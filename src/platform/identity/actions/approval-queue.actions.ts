"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"

export async function getPendingApprovalsAction() {
  try {
    const session = await loadSession()
    
    // In a real system, there would be a "pending" status for requests awaiting manager PIN.
    // We fetch them here.
    const pending = await db.approvalToken.findMany({
      where: {
        workspaceId: session.workspace.id,
        status: "pending"
      },
      orderBy: { createdAt: "desc" }
    })
    
    return ok(pending)
  } catch (e) {
    return fail(e)
  }
}
