"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"

export type BroadcastViewModel = {
  id: string
  name: string
  type: "email" | "sms"
  status: "sent" | "scheduled"
  audience: number
  openRate: number
  clickRate: number
  scheduledFor: Date
}

export async function getBroadcasts(): Promise<BroadcastViewModel[]> {
  const session = await loadSession()
  const workspaceId = session.workspace.id

  const actions = await db.preparedAction.findMany({
    where: { 
      workspaceId,
      actionType: { in: ["send_email", "send_sms", "broadcast"] }
    },
    orderBy: { createdAt: "desc" }
  })

  return actions.map(action => {
    const payload = action.actionPayload as Record<string, any>
    const type = (action.actionType === "send_sms" || payload?.channel === "sms") ? "sms" : "email"
    const status = action.status === "completed" ? "sent" : "scheduled"

    return {
      id: action.id,
      name: payload?.campaignName || payload?.subject || `Broadcast ${action.id.slice(-4)}`,
      type,
      status,
      audience: payload?.audienceCount || 0,
      openRate: payload?.stats?.openRate || 0,
      clickRate: payload?.stats?.clickRate || 0,
      scheduledFor: action.createdAt
    }
  })
}
