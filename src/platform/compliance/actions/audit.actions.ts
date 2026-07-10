"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"

export async function getEntityAuditLogsAction(entityId: string, entityType: string) {
  try {
    const session = await loadSession()
    
    const logs = await db.auditLog.findMany({
      where: {
        workspaceId: session.workspace.id,
        entityId,
        entityType
      },
      orderBy: { performedAt: "desc" },
      take: 50
    })
    
    return ok(logs)
  } catch (e) {
    return fail(e)
  }
}
