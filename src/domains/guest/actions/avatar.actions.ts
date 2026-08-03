"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"

// AdoreU — Avatar Update Actions
// Updates avatarUrl on TeamMember and User records.
// Note: Customer model does not have avatarUrl yet — needs schema migration.
// The image-upload component still works for client-side preview.

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"



import { requireCapability } from "@/lib/capability"
import { z } from "zod"

const updateAvatarSchema = z.object({
  id: z.string().min(1),
  avatarUrl: z.string().url().nullable()
})

export async function updateCustomerAvatarAction(customerId: string, avatarUrl: string | null) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:customer.edit" })
    
    const parsed = updateAvatarSchema.parse({ id: customerId, avatarUrl })
    
    await db.customer.update({
      where: { id: parsed.id, workspaceId: session.workspace.id },
      data: { avatarUrl: parsed.avatarUrl },
    })
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}

/**
 * Update a staff member's avatar URL.
 * Works immediately — TeamMember has avatarUrl.
 */
export async function updateStaffAvatarAction(staffId: string, avatarUrl: string | null) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:member.edit" })
    
    const parsed = updateAvatarSchema.parse({ id: staffId, avatarUrl })
    
    await db.teamMember.update({
      where: { id: parsed.id, workspaceId: session.workspace.id },
      data: { avatarUrl: parsed.avatarUrl },
    })
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}
