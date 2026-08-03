import { db } from "@/lib/db"
import { InvoiceStatus } from "@prisma/client"
import { EventTypes, publishEvent } from "@/lib/events"

export const invoiceService = {
  /**
   * Locks an invoice for checkout. No modifications can be made once locked.
   */
  async lockInvoice(workspaceId: string, invoiceId: string, userId: string) {
    const invoice = await db.invoice.findUnique({ where: { id: invoiceId } })
    if (!invoice) throw new Error("Invoice not found")
    if (invoice.workspaceId !== workspaceId) throw new Error("Unauthorized")
    
    if (invoice.status !== InvoiceStatus.draft) {
      throw new Error(`Cannot lock invoice in status: ${invoice.status}`)
    }

    const updated = await db.invoice.update({
      where: { id: invoiceId },
      data: {
        status: InvoiceStatus.locked,
        lockedByUserId: userId,
        lockedAt: new Date()
      }
    })

    await publishEvent({
      type: EventTypes.INVOICE_LOCKED,
      workspaceId,
      entityType: "invoice",
      entityId: invoiceId,
      performedBy: userId,
      payload: { totalAmount: invoice.totalAmount }
    })

    return updated
  },

  /**
   * Unlocks an invoice if the checkout was cancelled.
   */
  async unlockInvoice(workspaceId: string, invoiceId: string, userId: string) {
    const invoice = await db.invoice.findUnique({ where: { id: invoiceId } })
    if (!invoice) throw new Error("Invoice not found")
    if (invoice.workspaceId !== workspaceId) throw new Error("Unauthorized")
    
    if (invoice.status !== InvoiceStatus.locked) {
      throw new Error(`Cannot unlock invoice in status: ${invoice.status}`)
    }

    // Only the user who locked it or a manager can unlock it. (Simplified for pilot)
    const updated = await db.invoice.update({
      where: { id: invoiceId },
      data: {
        status: InvoiceStatus.draft,
        lockedByUserId: null,
        lockedAt: null
      }
    })

    await publishEvent({
      type: EventTypes.INVOICE_UNLOCKED,
      workspaceId,
      entityType: "invoice",
      entityId: invoiceId,
      performedBy: userId,
      payload: {}
    })

    return updated
  },

  /**
   * Marks an invoice as paid. Only works if locked and balanceDue == 0.
   */
  async markAsPaid(workspaceId: string, invoiceId: string, userId: string, tx: any = db) {
    const invoice = await tx.invoice.findUnique({ where: { id: invoiceId } })
    if (!invoice) throw new Error("Invoice not found")
    if (invoice.workspaceId !== workspaceId) throw new Error("Unauthorized")
    
    if (invoice.status !== InvoiceStatus.locked) {
      throw new Error(`Invoice must be locked before it can be paid. Status is: ${invoice.status}`)
    }

    // Mathematical integrity check
    if (Number(invoice.balanceDue) > 0) {
      throw new Error(`Cannot mark as paid. Balance due: ${invoice.balanceDue}`)
    }

    const updated = await tx.invoice.update({
      where: { id: invoiceId },
      data: {
        status: InvoiceStatus.paid,
        finalizedAt: new Date(),
        finalizedBy: userId
      }
    })

    await publishEvent({
      type: EventTypes.INVOICE_FINALIZED,
      workspaceId,
      entityType: "invoice",
      entityId: invoiceId,
      performedBy: userId,
      payload: { 
        customerId: invoice.customerId,
        totalAmount: invoice.totalAmount 
      }
    })

    return updated
  }
}
