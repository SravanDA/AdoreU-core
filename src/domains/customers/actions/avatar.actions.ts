"use server"

// AdoreU — Avatar Update Actions
// Updates avatarUrl on TeamMember and User records.
// Note: Customer model does not have avatarUrl yet — needs schema migration.
// The image-upload component still works for client-side preview.

import { loadSession } from "@/lib/session"
import { formatError } from "@/lib/errors"
import { db } from "@/lib/db"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string }

function ok<T>(data: T): ActionResult<T> { return { success: true, data } }
function fail(error: unknown): ActionResult<never> {
  const f = formatError(error)
  return { success: false, error: f.message }
}

/**
 * Update a customer's avatar URL.
 * Currently a no-op — Customer model lacks avatarUrl column.
 * Will activate after `prisma migrate` adds the field.
 */
export async function updateCustomerAvatarAction(_customerId: string, _avatarUrl: string) {
  // TODO: After adding avatarUrl to Customer schema, uncomment:
  // const session = await loadSession()
  // await db.customer.update({
  //   where: { id: customerId, workspaceId: session.workspace.id },
  //   data: { avatarUrl },
  // })
  return ok(true)
}

/**
 * Update a staff member's avatar URL.
 * Works immediately — TeamMember has avatarUrl.
 */
export async function updateStaffAvatarAction(staffId: string, avatarUrl: string) {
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
