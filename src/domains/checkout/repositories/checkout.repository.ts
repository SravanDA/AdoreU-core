// AdoreU — Checkout Repository
// Handles invoice creation, payment recording. Financial data is immutable.

import { db } from "@/lib/db"
import { NotFoundError } from "@/lib/errors"

export interface CreateInvoiceInput {
  customerId: string
  appointmentId?: string
  items: {
    itemType: "service" | "product" | "package" | "membership"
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
}

export interface RecordPaymentInput {
  invoiceId: string
  amount: number
  method: "cash" | "card" | "upi" | "bank_transfer" | "wallet" | "other"
  referenceId?: string
}

export const checkoutRepository = {
  async generateInvoiceNumber(workspaceId: string): Promise<string> {
    const count = await db.invoice.count({ where: { workspaceId } })
    return `INV-${String(count + 1).padStart(5, "0")}`
  },

  async createInvoice(workspaceId: string, input: CreateInvoiceInput, createdBy?: string, tx: any = db) {
    // Generate invoice number uses global db for counting, or tx if provided
    const count = await tx.invoice.count({ where: { workspaceId } })
    const invoiceNumber = `INV-${String(count + 1).padStart(5, "0")}`

    const subtotal = input.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

    let discountAmount = 0
    if (input.discountType === "percentage" && input.discountValue) {
      discountAmount = (subtotal * input.discountValue) / 100
    } else if (input.discountType === "fixed" && input.discountValue) {
      discountAmount = input.discountValue
    }

    const taxableAmount = subtotal - discountAmount
    const tipAmount = input.tipAmount ?? 0
    // Total amount tax should really just sum the item taxAmounts. If they are provided, use them.
    // Otherwise fallback to legacy math.
    let taxAmount = 0
    let totalTaxable = 0
    
    // We expect the pipeline to have provided item-level taxAmounts
    input.items.forEach(item => {
      if (item.taxAmount !== undefined) taxAmount += item.taxAmount
      else totalTaxable += (item.unitPrice * item.quantity)
    })
    
    // Fallback if item taxes weren't provided (legacy UI)
    if (taxAmount === 0 && totalTaxable > 0 && input.discountType !== undefined) {
      // rough legacy calculation
      const tempTaxable = subtotal - discountAmount
      taxAmount = (tempTaxable * 18) / 100 
    }

    const totalAmount = taxableAmount + taxAmount + tipAmount

    return tx.invoice.create({
      data: {
        workspaceId,
        customerId: input.customerId,
        appointmentId: input.appointmentId ?? null,
        invoiceNumber,
        subtotal,
        discountAmount,
        discountType: (input.discountType ?? "none") as never,
        discountValue: input.discountValue ?? null,
        taxAmount,
        taxRate: 0, // Store 0 at top level, rely on items
        tipAmount,
        totalAmount,
        amountPaid: 0,
        balanceDue: totalAmount,
        status: "draft",
        items: {
          create: input.items.map((item) => ({
            workspaceId,
            itemType: item.itemType as never,
            itemId: item.itemId,
            itemName: item.itemName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.unitPrice * item.quantity,
            taxRate: item.taxRate ?? 0,
            taxAmount: item.taxAmount ?? 0,
            soldByStaffId: item.soldByStaffId ?? null,
            recommendedByStaffId: item.recommendedByStaffId ?? null,
          })),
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
  },

  async findInvoiceById(workspaceId: string, id: string) {
    const invoice = await db.invoice.findFirst({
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
    return db.invoice.findFirst({
      where: { workspaceId, appointmentId },
      include: {
        items: true,
        payments: true,
        customer: { select: { id: true, fullName: true, phone: true } },
      },
    })
  },

  async finalizeInvoice(workspaceId: string, id: string, finalizedBy?: string) {
    return db.invoice.update({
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
    const invoice = await this.findInvoiceById(workspaceId, input.invoiceId)

    const payment = await db.payment.create({
      data: {
        workspaceId,
        invoiceId: input.invoiceId,
        amount: input.amount,
        method: input.method as never,
        status: "completed" as never,
        referenceId: input.referenceId ?? null,
      },
    })

    // Update invoice totals
    const newPaid = Number(invoice.amountPaid) + input.amount
    const newBalance = Number(invoice.totalAmount) - newPaid
    const newStatus = newBalance <= 0 ? "paid" : "partially_paid"

    await db.invoice.update({
      where: { id: input.invoiceId },
      data: {
        amountPaid: newPaid,
        balanceDue: Math.max(0, newBalance),
        status: newStatus as never,
      },
    })

    return payment
  },

  async getInvoicesByCustomer(workspaceId: string, customerId: string) {
    return db.invoice.findMany({
      where: { workspaceId, customerId },
      include: { items: true, payments: true },
      orderBy: { createdAt: "desc" },
    })
  },
}
