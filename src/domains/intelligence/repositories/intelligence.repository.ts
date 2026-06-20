import { db } from "@/lib/db"
import type { Signal, Opportunity } from "../types/intelligence.types"

export const intelligenceRepository = {
  // Signals
  async getActiveSignals(workspaceId: string, limit = 5): Promise<Signal[]> {
    return db.signal.findMany({
      where: {
        workspaceId,
        status: "active",
      },
      orderBy: [
        { severity: "desc" },
        { createdAt: "desc" }
      ],
      take: limit,
    })
  },

  async dismissSignal(workspaceId: string, signalId: string) {
    return db.signal.update({
      where: { id: signalId, workspaceId },
      data: {
        status: "dismissed" as never,
        dismissedAt: new Date(),
      }
    })
  },

  // Opportunities
  async getActiveOpportunities(workspaceId: string, limit = 3): Promise<Opportunity[]> {
    return db.opportunity.findMany({
      where: {
        workspaceId,
        status: "identified",
      },
      orderBy: [
        { priority: "desc" },
        { potentialValue: "desc" },
        { createdAt: "desc" }
      ],
      take: limit,
    })
  },

  async actionOpportunity(workspaceId: string, opportunityId: string, userId?: string) {
    return db.opportunity.update({
      where: { id: opportunityId, workspaceId },
      data: {
        status: "actioned" as never,
        actionedAt: new Date(),
        actionedBy: userId,
      }
    })
  },
}
