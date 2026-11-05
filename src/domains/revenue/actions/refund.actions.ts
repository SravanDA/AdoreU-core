"use server"

import { revalidatePath } from "next/cache"
import { refundService } from "../services/refund.service"
import { requireCapability } from "@/lib/capability"
import { loadSession } from "@/lib/session"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { fullRefundSchema, itemRefundSchema, type FullRefundInput, type ItemRefundInput } from "../validators/refund.validators"

export async function processFullRefundAction(input: FullRefundInput) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "checkout:issue_refund" })
    
    const parsed = fullRefundSchema.parse(input)
    
    const refund = await refundService.processFullRefund(
      session.workspace.id, 
      parsed.invoiceId, 
      parsed.reason, 
      session.user.id
    )
    
    return ok(serializeClient(refund))
  } catch (error: any) {
    return fail(error)
  }
}

export async function processItemRefundAction(input: ItemRefundInput) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "checkout:issue_refund" })
    
    const parsed = itemRefundSchema.parse(input)
    
    const refund = await refundService.processItemRefund(
      session.workspace.id, 
      parsed.invoiceId, 
      parsed.itemsToRefund, 
      parsed.reason, 
      session.user.id
    )
    
    return ok(serializeClient(refund))
  } catch (error: any) {
    return fail(error)
  }
}

export async function getInvoiceForRefundAction(query: string) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    await requireCapability({ workspaceId, userId: session.user.id, capabilityCode: "checkout:issue_refund" })

    const trimmed = query.trim()
    if (!trimmed) {
      return fail(new Error("Please enter an invoice number or client name"))
    }

    const { db } = await import("@/lib/db")

    const invoice = await db.invoice.findFirst({
      where: {
        workspaceId,
        status: { in: ["paid", "finalized", "partially_refunded", "locked"] },
        OR: [
          { invoiceNumber: { equals: trimmed, mode: "insensitive" } },
          { id: trimmed },
          { customer: { fullName: { contains: trimmed, mode: "insensitive" } } }
        ]
      },
      include: {
        items: true,
        customer: { select: { id: true, fullName: true, phone: true } },
        payments: true
      },
      orderBy: { createdAt: "desc" }
    })

    if (!invoice) {
      return fail(new Error(`No refundable invoice found for "${trimmed}"`))
    }

    return ok({
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber || invoice.id.slice(-6).toUpperCase(),
      clientName: invoice.customer?.fullName || "Walk-in Guest",
      date: invoice.createdAt.toISOString(),
      total: Number(invoice.totalAmount),
      items: invoice.items.map(i => ({
        id: i.id,
        name: i.itemName,
        price: Number(i.unitPrice),
        quantity: i.quantity
      }))
    })
  } catch (error: any) {
    return fail(error)
  }
}
