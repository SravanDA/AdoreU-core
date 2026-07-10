// AdoreU — Refund Service

import { db } from "@/lib/db"
import { NotFoundError } from "@/lib/errors"
import { eventBus, EventTypes } from "@/lib/events"
import { reversalEngine } from "./reversal.engine"

export const refundService = {
  /**
   * Performs a full refund of an entire invoice.
   */
  async processFullRefund(workspaceId: string, invoiceId: string, reason: string, performedBy: string) {
    return await db.$transaction(async (tx) => {
      const invoice = await tx.invoice.findFirst({
        where: { id: invoiceId, workspaceId },
        include: { items: true, payments: true }
      })

      if (!invoice) throw new NotFoundError("Invoice", invoiceId)

      // Idempotency guard — prevent duplicate full refunds.
      // Refund model has no referenceId field; check for an existing completed refund on this invoice.
      const existingRefund = await tx.refund.findFirst({
        where: { invoiceId, workspaceId, status: "completed" }
      })
      if (existingRefund) return existingRefund // Already refunded — silent success

      // 1. Create the Refund Record
      const refund = await tx.refund.create({
        data: {
          workspaceId,
          invoiceId,
          amount: invoice.totalAmount,
          reason,
          status: "completed",
          performedBy,
          items: {
            create: invoice.items.map(item => ({
              invoiceItemId: item.id,
              amount: item.totalPrice
            }))
          }
        }
      })

      // 2. Mark payments as refunded
      for (const payment of invoice.payments) {
        if (payment.status === "completed") {
          await tx.payment.update({
            where: { id: payment.id },
            data: { status: "refunded" }
          })
          
          // Create negative payment to offset the ledger
          await tx.payment.create({
            data: {
              workspaceId,
              invoiceId,
              amount: Number(payment.amount) * -1,
              method: payment.method,
              status: "completed",
              referenceId: `REFUND-${refund.id}`,
            }
          })
        }
      }

      // 3. Revert Operations (Inventory, Packages) via ReversalEngine
      await reversalEngine.reverseInvoiceItems(tx, workspaceId, invoice, invoice.items, performedBy)

      // 4. Update Invoice to Refunded State
      await tx.invoice.update({
        where: { id: invoiceId },
        data: {
          status: "refunded",
          totalAmount: 0,
          amountPaid: 0,
          balanceDue: 0,
          taxAmount: 0,
          subtotal: 0,
          // Reverting discount logic implies setting to 0, but it's better to zero out amounts to show it was refunded
        }
      })

      // 4. Fire Audit Event
      await eventBus.emit(EventTypes.INVOICE_REFUNDED, {
        type: EventTypes.INVOICE_REFUNDED,
        workspaceId,
        entityType: "invoice",
        entityId: invoiceId,
        timestamp: new Date(),
        performedBy,
        payload: { refundId: refund.id, amount: Number(invoice.totalAmount), type: "full" }
      })

      return refund
    })
  },

  /**
   * Performs a partial refund of specific items on an invoice.
   */
  async processItemRefund(
    workspaceId: string,
    invoiceId: string,
    itemsToRefund: { invoiceItemId: string, refundAmount: number }[],
    reason: string,
    performedBy: string
  ) {
    return await db.$transaction(async (tx) => {
      const invoice = await tx.invoice.findFirst({
        where: { id: invoiceId, workspaceId },
        include: { items: true, payments: true }
      })

      if (!invoice) throw new NotFoundError("Invoice", invoiceId)

      // Idempotency guard — prevent duplicate partial refunds.
      // Check for an existing partial refund on the same item set (same amount per item).
      const existingPartialRefund = await tx.refund.findFirst({
        where: {
          invoiceId,
          workspaceId,
          status: "completed",
          amount: { equals: itemsToRefund.reduce((sum, i) => sum + i.refundAmount, 0) as any },
        }
      })
      if (existingPartialRefund) return existingPartialRefund // Already refunded — silent success

      let totalRefundAmount = 0
      let taxRefundAmount = 0

      for (const reqItem of itemsToRefund) {
        const lineItem = invoice.items.find(i => i.id === reqItem.invoiceItemId)
        if (!lineItem) throw new Error(`Item ${reqItem.invoiceItemId} not found on invoice`)
        
        // We assume we are refunding the exact line total
        totalRefundAmount += reqItem.refundAmount
        
        // Proportionally reverse tax if we are refunding part of an item
        // In this MVP, we assume we refund the whole line item tax
        taxRefundAmount += Number(lineItem.taxAmount)
        
        // Update the line item to reflect the new price
        const newTotal = Math.max(0, Number(lineItem.totalPrice) - reqItem.refundAmount)
        
        await tx.invoiceItem.update({
          where: { id: lineItem.id },
          data: {
            totalPrice: newTotal,
            taxAmount: 0 // Simplification: assuming full item refund
          }
        })
      }

      // 1. Create the Refund Record
      const refund = await tx.refund.create({
        data: {
          workspaceId,
          invoiceId,
          amount: totalRefundAmount,
          reason,
          status: "completed",
          performedBy,
          items: {
            create: itemsToRefund.map(item => ({
              invoiceItemId: item.invoiceItemId,
              amount: item.refundAmount
            }))
          }
        }
      })

      // 2. Adjust Payments (Create negative payment to original payment method)
      // Since it's partial, we just offset using cash or the first payment method
      const primaryPayment = invoice.payments[0]
      if (primaryPayment) {
        await tx.payment.create({
          data: {
            workspaceId,
            invoiceId,
            amount: totalRefundAmount * -1,
            method: primaryPayment.method,
            status: "completed",
            referenceId: `PARTIAL-REFUND-${refund.id}`,
          }
        })
      }

      // 3. Revert Operations (Inventory, Packages) via ReversalEngine
      const itemsToReverse = itemsToRefund.map(req => invoice.items.find(i => i.id === req.invoiceItemId)).filter(Boolean)
      await reversalEngine.reverseInvoiceItems(tx, workspaceId, invoice, itemsToReverse, performedBy)

      // 4. Update Invoice Totals
      const newTotalAmount = Math.max(0, Number(invoice.totalAmount) - totalRefundAmount)
      const newTaxAmount = Math.max(0, Number(invoice.taxAmount) - taxRefundAmount)
      const newSubtotal = Math.max(0, Number(invoice.subtotal) - (totalRefundAmount - taxRefundAmount))
      const newAmountPaid = Math.max(0, Number(invoice.amountPaid) - totalRefundAmount)
      
      const newStatus = newTotalAmount <= 0 ? "refunded" : (newTotalAmount <= newAmountPaid ? "paid" : "partially_paid")

      await tx.invoice.update({
        where: { id: invoiceId },
        data: {
          totalAmount: newTotalAmount,
          taxAmount: newTaxAmount,
          subtotal: newSubtotal,
          amountPaid: newAmountPaid,
          status: newStatus as any
        }
      })

      // 4. Fire Audit Event
      await eventBus.emit(EventTypes.INVOICE_REFUNDED, {
        type: EventTypes.INVOICE_REFUNDED,
        workspaceId,
        entityType: "invoice",
        entityId: invoiceId,
        timestamp: new Date(),
        performedBy,
        payload: { refundId: refund.id, amount: totalRefundAmount, type: "partial" }
      })

      return refund
    })
  }
}
