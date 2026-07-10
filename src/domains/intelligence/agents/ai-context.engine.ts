import { db } from "@/lib/db"

export interface AIContextPayload {
  customerProfile: any
  activeJourneys: any[]
  financialSummary: any
  recentInteractions: any[]
  activeRisks: any[]
  capabilities: string[] // What actions the AI is allowed to suggest
}

export const aiContextEngine = {
  /**
   * Aggregates a comprehensive, read-only context payload for an AI Agent.
   * This is the ONLY way an AI Agent should gather data.
   */
  async buildCustomerContext(workspaceId: string, customerId: string, agentRole: "coach" | "executive" | "marketing"): Promise<AIContextPayload> {
    
    // 1. Core Profile
    const customer = await db.customer.findUnique({
      where: { id: customerId }
    })
    if (!customer) throw new Error("Customer not found")

    // 2. Journey State
    const activeJourneys = await db.customerJourney.findMany({
      where: { workspaceId, customerId, status: "active" },
      select: {
        id: true,
        name: true,
        healthState: true,
        healthScore: true,
        expectedEndDate: true,
        priority: true
      }
    })

    // 3. Financial State (Aggregated securely)
    // Here we query the Customer360 cache instead of the raw ledger to save latency
    const cache = customer.profile360Cache as any || {}
    const financialSummary = {
      ltv: cache.lifetimeValue || 0,
      totalVisits: cache.totalVisits || 0,
      lastVisitDate: cache.lastVisitDate,
      noShowCount: cache.noShowCount || 0
    }

    // 4. Memory Context
    const memories = await db.relationshipMemory.findMany({
      where: { workspaceId, customerId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { category: true, content: true, importance: true }
    })

    // 5. Determine Allowed Capabilities
    // Limits what the AI is allowed to "recommend" based on its role
    let capabilities: string[] = []
    if (agentRole === "marketing") {
      capabilities = ["draft_campaign", "suggest_offer", "recommend_audience"]
    } else if (agentRole === "coach") {
      capabilities = ["explain_journey", "recommend_next_step"]
    } else if (agentRole === "executive") {
      capabilities = ["summarize_risk", "suggest_intervention"]
    }

    // Combine into final payload
    return {
      customerProfile: {
        id: customer.id,
        name: customer.fullName,
        marketingOptIn: customer.marketingOptIn
      },
      activeJourneys,
      financialSummary,
      recentInteractions: memories,
      activeRisks: activeJourneys.filter(j => j.healthState === "critical" || j.healthState === "at_risk"),
      capabilities
    }
  }
}
