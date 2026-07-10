"use server"

import { formatError } from "@/lib/errors"

import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { db } from "@/lib/db"
import { EventTypes, publishEvent } from "@/lib/events"
import { ok, fail } from "@/lib/utils"

export async function revokeAllDeviceSessionsAction() {
  try {
    const session = await loadSession()
    await requireCapability({ 
      workspaceId: session.workspace.id, 
      userId: session.user.id, 
      capabilityCode: "workspace:manage_security" 
    })

    const deleted = await db.deviceSession.deleteMany({
      where: { workspaceId: session.workspace.id }
    })

    await publishEvent({
      type: EventTypes.SESSION_REVOKED,
      workspaceId: session.workspace.id,
      entityType: "workspace",
      entityId: session.workspace.id,
      performedBy: session.user.id,
      payload: { count: deleted.count, reason: "Manual bulk revocation" },
    })

    return ok({ revokedCount: deleted.count })
  } catch (error) {
    return fail(formatError(error))
  }
}
