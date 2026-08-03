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
    
    revalidatePath("/business")
    revalidatePath("/today")
    revalidatePath("/sales")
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
    
    revalidatePath("/business")
    revalidatePath("/today")
    revalidatePath("/sales")
    return ok(serializeClient(refund))
  } catch (error: any) {
    return fail(error)
  }
}
