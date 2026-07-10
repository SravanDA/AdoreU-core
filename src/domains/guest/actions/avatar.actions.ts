"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"

// AdoreU — Avatar Update Actions
// Updates avatarUrl on TeamMember and User records.
// Note: Customer model does not have avatarUrl yet — needs schema migration.
// The image-upload component still works for client-side preview.

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"



export async function updateCustomerAvatarAction(customerId: string, avatarUrl: string | null) {
  try {
    const session = await loadSession()
    await db.customer.update({
      where: { id: customerId, workspaceId: session.workspace.id },
      data: { avatarUrl },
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
    await db.teamMember.update({
      where: { id: staffId, workspaceId: session.workspace.id },
      data: { avatarUrl },
    })
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}
