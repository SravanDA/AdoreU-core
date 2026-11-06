import { db } from "@/lib/db"
import { ItemStatus, InboxItemType } from "@prisma/client"

export interface CreateInboxItemInput {
  title: string
  description?: string
  type: InboxItemType
  contextPayload?: any
  priority?: "low" | "medium" | "high" | "critical"
  queue?: string
}

export const inboxService = {
  async listItems(workspaceId: string, queue?: string, status?: ItemStatus) {
    return db.inboxItem.findMany({
      where: {
        workspaceId,
        ...(queue ? { queue } : {}),
        ...(status ? { status } : {}),
      },
      orderBy: { createdAt: "desc" }
    })
  },

  async createItem(workspaceId: string, input: CreateInboxItemInput, _createdById?: string) {
    return db.inboxItem.create({
      data: {
        workspaceId,
        title: input.title,
        type: input.type,
        contextPayload: input.contextPayload || {},
        queue: input.queue || "general",
        status: "open"
      }
    })
  },

  async claimItem(workspaceId: string, id: string, userId: string) {
    return db.inboxItem.update({
      where: { id, workspaceId },
      data: { status: "claimed", claimedById: userId }
    })
  },

  async resolveItem(workspaceId: string, id: string, userId: string, _resolutionData?: any) {
    return db.inboxItem.update({
      where: { id, workspaceId },
      data: { status: "resolved", claimedById: userId }
    })
  },

  async dismissItem(workspaceId: string, id: string, userId: string) {
    return db.inboxItem.update({
      where: { id, workspaceId },
      data: { status: "dismissed", claimedById: userId }
    })
  }
}
