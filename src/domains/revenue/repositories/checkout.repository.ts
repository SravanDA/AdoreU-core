// AdoreU — Checkout Repository
// Handles invoice creation, payment recording. Financial data is immutable.

import { getTenantDb } from "@/lib/tenant-db"
import { Prisma, PricingAdjustment } from "@prisma/client"
import { NotFoundError } from "@/lib/errors"
import { sequenceService } from "../services/sequence.service"

export interface CreateInvoiceInput {
  customerId: string
  appointmentId?: string
  idempotencyKey?: string
  items: {
    itemType: "service" | "product" | "package" | "membership" | "gift_card"
    itemId: string
    itemName: string
    quantity: number
    unitPrice: number
    taxRate?: number
    taxAmount?: number
    soldByStaffId?: string
    recommendedByStaffId?: string
  }[]
  discountType?: "none" | "fixed" | "percentage" | "points"
  discountValue?: number
  tipAmount?: number
  tipAllocations?: { staffId: string, amount: number }[]
  packageRedemptions?: { customerPackageId: string, serviceId: string }[]
  membershipUsages?: { customerMembershipId: string, benefitId: string }[]
  pricingSessionSnapshot?: any
}

export interface RecordPaymentInput {
  invoiceId: string
  amount: number
  method: "cash" | "card" | "upi" | "bank_transfer" | "wallet" | "other"
  referenceId?: string
}

export const checkoutRepository = {
  async generateInvoiceNumber(workspaceId: string): Promise<string> {
    const year = new Date().getFullYear()
    return sequenceService.getNextSequence(workspaceId, "INVOICE", `INV-${year}-`, 5)
  },

  async createInvoice(workspaceId: string, input: CreateInvoiceInput, createdBy?: string, tx?: any) {
    const MAX_RETRIES = 3
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        return await this._createInvoiceAttempt(workspaceId, input, createdBy, tx)
      } catch (e: any) {
        // ponytail: P2002 = Prisma unique constraint. Retry with a fresh sequence number.
        const isUniqueViolation = e?.code === "P2002" || e?.message?.includes("Unique constraint")
        
        // If we are operating inside an existing transaction, we CANNOT retry 
        // because the transaction is already poisoned by Postgres. Bubble it up.
        if (tx) {
          throw e
        }
        
        if (isUniqueViolation && attempt < MAX_RETRIES - 1) continue
        throw e
      }
    }
    // Unreachable, but TypeScript needs it
    throw new Error("Invoice creation failed after retries")
  },

  async _createInvoiceAttempt(workspaceId: string, input: CreateInvoiceInput, createdBy?: string, tx?: any) {
    const tenantDb = tx ?? getTenantDb(workspaceId)
    const year = new Date().getFullYear()
    // Run sequence generation OUTSIDE the transaction so it doesn't roll back if createInvoice fails with P2002
    const invoiceNumber = await sequenceService.getNextSequence(workspaceId, "INVOICE", `INV-${year}-`, 5)

    let subtotal = 0
    let discountAmount = 0
    let taxAmount = 0
    let totalAmount = 0
    let tipAmount = input.tipAmount ?? 0
    
    let pricingSessionId = undefined

    // APEX-032: If Pricing Engine was used, bypass manual calculations and persist the session
    if (input.pricingSessionSnapshot) {
      const snap = input.pricingSessionSnapshot
      subtotal = snap.subtotal
      discountAmount = snap.totalSavings
      taxAmount = snap.totalTax
      totalAmount = snap.grandTotal + tipAmount

      // Persist the Pricing Session
      const session = await tenantDb.pricingSession.create({
        data: {
          workspaceId,
          customerId: input.customerId,
          status: "locked",
          subtotal: snap.subtotal,
          totalAdjustments: snap.totalSavings,
          netAmount: snap.netAmount,
          totalTax: snap.totalTax,
          grandTotal: snap.grandTotal,
          totalSavings: snap.totalSavings,
          resultSnapshot: snap as unknown as Prisma.InputJsonValue,
          lockedAt: new Date(),
          adjustments: {
            create: snap.approvedAdjustments.map((a: PricingAdjustment) => ({
              workspaceId,
              type: a.type,
              source: a.source,
              scope: a.scope,
              mode: a.mode,
              value: a.value,
              computedAmount: a.computedAmount,
              reasonCode: a.reasonCode,
              appliedBy: a.appliedBy,
              priority: a.priority
            }))
          }
        }
      })
      pricingSessionId = session.id
    } else {
      // Legacy Calculation Pipeline
      subtotal = input.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
      if (input.discountType === "percentage" && input.discountValue) {
        discountAmount = (subtotal * input.discountValue) / 100
      } else if (input.discountType === "fixed" && input.discountValue) {
        discountAmount = input.discountValue
      }
      
      const taxableAmount = subtotal - discountAmount
      let totalTaxable = 0
      
      input.items.forEach(item => {
        if (item.taxAmount !== undefined) taxAmount += item.taxAmount
        else totalTaxable += (item.unitPrice * item.quantity)
      })
      
      if (taxAmount === 0 && totalTaxable > 0 && input.discountType !== undefined) {
        taxAmount = ((subtotal - discountAmount) * 18) / 100 
      }
      totalAmount = taxableAmount + taxAmount + tipAmount
    }

    const createdInvoice = await tenantDb.invoice.create({
      data: {
        workspaceId,
        customerId: input.customerId,
        appointmentId: input.appointmentId ?? null,
        idempotencyKey: input.idempotencyKey ?? null,
        invoiceNumber,
        subtotal,
        discountAmount,
        discountType: (input.discountType ?? "none") as never,
        discountValue: input.discountValue ?? null,
        taxAmount,
        taxRate: 0, 
        cgst: input.pricingSessionSnapshot ? input.pricingSessionSnapshot.items.reduce((sum: number, i: any) => sum + (i.cgst || 0), 0) : 0,
        sgst: input.pricingSessionSnapshot ? input.pricingSessionSnapshot.items.reduce((sum: number, i: any) => sum + (i.sgst || 0), 0) : 0,
        igst: input.pricingSessionSnapshot ? input.pricingSessionSnapshot.items.reduce((sum: number, i: any) => sum + (i.igst || 0), 0) : 0,
        cess: input.pricingSessionSnapshot ? input.pricingSessionSnapshot.items.reduce((sum: number, i: any) => sum + (i.cess || 0), 0) : 0,
        tipAmount,
        totalAmount,
        amountPaid: 0,
        balanceDue: totalAmount,
        status: "draft",
        items: {
          create: input.items.map((item) => {
             // If APEX-032 engine was used, look up exact item tax/totals from snapshot
             let itemTaxAmount = item.taxAmount ?? 0
             let itemTotalPrice = item.unitPrice * item.quantity
             
             let itemCgst = 0
             let itemSgst = 0
             let itemIgst = 0
             let itemCess = 0
             let isTaxInclusive = true
             let taxCategoryId = null
             
             if (input.pricingSessionSnapshot) {
               const snapItem = input.pricingSessionSnapshot.items.find((i: any) => i.id === item.itemId || i.name === item.itemName)
               if (snapItem) {
                 itemTaxAmount = snapItem.taxAmount
                 itemTotalPrice = snapItem.adjustedAmount
                 itemCgst = snapItem.cgst || 0
                 itemSgst = snapItem.sgst || 0
                 itemIgst = snapItem.igst || 0
                 itemCess = snapItem.cess || 0
                 isTaxInclusive = snapItem.isTaxInclusive
                 taxCategoryId = snapItem.taxCategory?.id || null
               }
             }

             return {
              workspaceId,
              itemType: item.itemType as never,
              itemId: item.itemId,
              itemName: item.itemName,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: itemTotalPrice,
              taxRate: item.taxRate ?? 0,
              taxAmount: itemTaxAmount,
              cgst: itemCgst,
              sgst: itemSgst,
              igst: itemIgst,
              cess: itemCess,
              isTaxInclusive,
              taxCategoryId,
              soldByStaffId: item.soldByStaffId || null,
              recommendedByStaffId: item.recommendedByStaffId || null,
            }
          }),
        },
        tipAllocations: input.tipAllocations && input.tipAllocations.length > 0 ? {
          create: input.tipAllocations.map(t => ({
            workspaceId,
            staffId: t.staffId,
            amount: t.amount
          }))
        } : undefined,
      },
      include: {
        items: true,
        customer: { select: { id: true, fullName: true, phone: true } },
      },
    })

    if (pricingSessionId) {
      await tenantDb.pricingSession.update({
        where: { id: pricingSessionId },
        data: { invoiceId: createdInvoice.id }
      })
    }

    return createdInvoice
  },

  async findInvoiceById(workspaceId: string, id: string) {
    const tenantDb = getTenantDb(workspaceId)
    const invoice = await tenantDb.invoice.findFirst({
      where: { id, workspaceId },
      include: {
        items: true,
        payments: true,
        customer: { select: { id: true, fullName: true, phone: true } },
      },
    })
    if (!invoice) throw new NotFoundError("Invoice", id)
    return invoice
  },

  async findInvoiceByAppointment(workspaceId: string, appointmentId: string) {
    const tenantDb = getTenantDb(workspaceId)
    return tenantDb.invoice.findFirst({
      where: { appointmentId },
      include: {
        items: true,
        payments: true,
        customer: { select: { id: true, fullName: true, phone: true } },
      },
    })
  },

  async finalizeInvoice(workspaceId: string, id: string, finalizedBy?: string) {
    const tenantDb = getTenantDb(workspaceId)
    return tenantDb.invoice.update({
      where: { id, workspaceId },
      data: {
        status: "finalized" as never,
        finalizedAt: new Date(),
        finalizedBy: finalizedBy ?? null,
      },
      include: {
        items: true,
      },
    })
  },

  async recordPayment(workspaceId: string, input: RecordPaymentInput) {
    const tenantDb = getTenantDb(workspaceId)
    
    return tenantDb.$transaction(async (tx) => {
      // Re-fetch invoice inside transaction to get latest values
      const invoice = await tx.invoice.findFirst({
        where: { id: input.invoiceId, workspaceId }
      })
      if (!invoice) throw new NotFoundError("Invoice", input.invoiceId)

      const payment = await tx.payment.create({
        data: {
          workspaceId,
          invoiceId: input.invoiceId,
          amount: input.amount,
          method: input.method as never,
          status: "completed" as never,
          referenceId: input.referenceId ?? null,
        },
      })

      const newPaid = Number(invoice.amountPaid) + input.amount
      const newBalance = Number(invoice.totalAmount) - newPaid
      const newStatus = newBalance <= 0 ? "paid" : "partially_paid"

      await tx.invoice.update({
        where: { id: input.invoiceId, workspaceId },
        data: {
          amountPaid: newPaid, // Safe inside interactive transaction with serializability (or at least we compute fresh)
          balanceDue: Math.max(0, newBalance),
          status: newStatus as never,
        },
      })

      if (newBalance <= 0 && invoice.appointmentId) {
        await tx.appointment.update({
          where: { id: invoice.appointmentId, workspaceId },
          data: { status: "checked_out" as never }
        })
      }

      return payment
    })
  },

  async getInvoicesByCustomer(workspaceId: string, customerId: string) {
    const tenantDb = getTenantDb(workspaceId)
    return tenantDb.invoice.findMany({
      where: { customerId },
      include: { items: true, payments: true },
      orderBy: { createdAt: "desc" },
    })
  },
}
