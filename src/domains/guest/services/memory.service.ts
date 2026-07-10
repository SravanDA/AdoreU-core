// AdoreU — Customer Memory Service

import { db } from "@/lib/db"

export const memoryService = {
  async addMemory(workspaceId: string, input: {
    customerId: string
    category: string
    title: string
    content: string
    importance: string
    confidence?: number
    source?: string
    createdBy?: string
  }) {
    // Determine expiration date automatically for transient memory types
    let expiresAt = null
    if (["life_event", "conversation"].includes(input.category)) {
      const futureDate = new Date()
      futureDate.setDate(futureDate.getDate() + 90) // Auto expire after 90 days
      expiresAt = futureDate
    }

    return db.relationshipMemory.create({
      data: {
        workspaceId,
        customerId: input.customerId,
        category: input.category as any,
        title: input.title,
        content: input.content,
        importance: input.importance as any,
        confidence: input.confidence || 100, // Default to 100 for manual entry
        source: input.source || "manual",
        expiresAt,
        createdBy: input.createdBy
      }
    })
  },
  
  async getMemories(workspaceId: string, customerId: string) {
    return db.relationshipMemory.findMany({
      where: { workspaceId, customerId, isActive: true },
      orderBy: { createdAt: "desc" }
    })
  },

  async getMemoriesByImportance(workspaceId: string, customerId: string, importance: "critical" | "important" | "contextual") {
    return db.relationshipMemory.findMany({
      where: { workspaceId, customerId, isActive: true, importance },
      orderBy: { createdAt: "desc" }
    })
  },
  
  async updateMemory(workspaceId: string, id: string, data: { title?: string; content?: string; importance?: string; category?: string; isActive?: boolean; expiresAt?: Date | null }) {
    return db.relationshipMemory.update({
      where: { id, workspaceId },
      data: {
        title: data.title,
        content: data.content,
        importance: data.importance as any,
        category: data.category as any,
        isActive: data.isActive,
        expiresAt: data.expiresAt
      }
    })
  },

  async archiveMemory(workspaceId: string, id: string) {
    return db.relationshipMemory.update({
      where: { id, workspaceId },
      data: { isActive: false }
    })
  }
}
