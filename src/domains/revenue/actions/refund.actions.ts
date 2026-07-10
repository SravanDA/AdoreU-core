"use server"

import { revalidatePath } from "next/cache"
import { refundService } from "../services/refund.service"
import { requireCapability } from "@/lib/capability"
import { loadSession } from "@/lib/session"

export async function processFullRefundAction(
  workspaceId: string,
  invoiceId: string,
  reason: string,
  performedBy: string
) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "checkout:issue_refund" })
    const refund = await refundService.processFullRefund(workspaceId, invoiceId, reason, performedBy)
    revalidatePath("/business")
    revalidatePath("/today")
    return { success: true, refund }
  } catch (error: any) {
    console.error("[Refund Action] Error processing full refund:", error)
    return { success: false, error: error.message }
  }
}

export async function processItemRefundAction(
  workspaceId: string,
  invoiceId: string,
  itemsToRefund: { invoiceItemId: string, refundAmount: number }[],
  reason: string,
  performedBy: string
) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "checkout:issue_refund" })
    const refund = await refundService.processItemRefund(workspaceId, invoiceId, itemsToRefund, reason, performedBy)
    revalidatePath("/business")
    revalidatePath("/today")
    return { success: true, refund }
  } catch (error: any) {
    console.error("[Refund Action] Error processing item refund:", error)
    return { success: false, error: error.message }
  }
}
