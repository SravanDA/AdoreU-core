// AdoreU — Checkout Repository
// Handles invoice creation, payment recording. Financial data is immutable.

import { getTenantDb } from "@/lib/tenant-db"
import { NotFoundError } from "@/lib/errors"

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
  discountType?: "none" | "fixed" | "percentage"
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
    const tenantDb = getTenantDb(workspaceId)
    const count = await tenantDb.invoice.count()
    const year = new Date().getFullYear()
    return `INV-${year}-${String(count + 1).padStart(5, "0")}`
  },

  async createInvoice(workspaceId: string, input: CreateInvoiceInput, createdBy?: string, tx?: any) {
    const tenantDb = tx ?? getTenantDb(workspaceId)
    const count = await tenantDb.invoice.count()
    const year = new Date().getFullYear()
    const invoiceNumber = `INV-${year}-${String(count + 1).padStart(5, "0")}`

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
          resultSnapshot: snap as any,
          lockedAt: new Date(),
          adjustments: {
            create: snap.approvedAdjustments.map((a: any) => ({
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
             
             if (input.pricingSessionSnapshot) {
               const snapItem = input.pricingSessionSnapshot.items.find((i: any) => i.id === item.itemId || i.name === item.itemName)
               if (snapItem) {
                 itemTaxAmount = snapItem.taxAmount
                 itemTotalPrice = snapItem.adjustedAmount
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
              soldByStaffId: item.soldByStaffId ?? null,
              recommendedByStaffId: item.recommendedByStaffId ?? null,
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
      where: { id },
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
      where: { id },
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
        where: { id: input.invoiceId },
        data: {
          amountPaid: newPaid, // Safe inside interactive transaction with serializability (or at least we compute fresh)
          balanceDue: Math.max(0, newBalance),
          status: newStatus as never,
        },
      })

      if (newBalance <= 0 && invoice.appointmentId) {
        await tx.appointment.update({
          where: { id: invoice.appointmentId },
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
