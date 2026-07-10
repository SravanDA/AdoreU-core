import { db } from "@/lib/db"

/**
 * These are the strict API contracts exposed by Journey OS.
 * Phase 7 (Discovery OS) MUST use these functions and is strictly forbidden
 * from querying the customer_journeys or customer_journey_steps tables directly.
 */
export const journeyContracts = {
  
  /**
   * Returns the exact recommended next step for the customer's primary active journey.
   */
  async getRecommendedNextStep(workspaceId: string, customerId: string) {
    const primaryJourney = await db.customerJourney.findFirst({
      where: {
        workspaceId,
        customerId,
        status: "active",
        priority: "primary"
      },
      include: {
        steps: {
          where: { completedAt: null },
          orderBy: { order: "asc" },
          take: 1
        }
      }
    })

    if (!primaryJourney || primaryJourney.steps.length === 0) return null

    const nextStep = primaryJourney.steps[0]
    return {
      journeyId: primaryJourney.id,
      journeyName: primaryJourney.name,
      stepId: nextStep.id,
      stepName: nextStep.name,
      targetDate: nextStep.targetDate,
      isDelayed: new Date() > nextStep.targetDate
    }
  },

  /**
   * Returns the aggregated health context of the customer's journeys.
   */
  async getJourneyHealth(workspaceId: string, customerId: string) {
    const journeys = await db.customerJourney.findMany({
      where: { workspaceId, customerId, status: "active" },
      select: { healthScore: true, healthState: true, name: true }
    })

    if (journeys.length === 0) return { status: "no_active_journeys", avgScore: null }

    const avgScore = journeys.reduce((sum, j) => sum + j.healthScore, 0) / journeys.length
    return {
      status: "active",
      avgScore,
      criticalJourneys: journeys.filter(j => j.healthState === "critical").map(j => j.name)
    }
  },

  /**
   * Returns the financial forecast for the customer's active journeys.
   */
  async getJourneyForecast(workspaceId: string, customerId: string) {
    const journeys = await db.customerJourney.findMany({
      where: { workspaceId, customerId, status: "active" }
    })

    return {
      totalRealized: journeys.reduce((sum, j) => sum + Number(j.realizedRevenue), 0),
      totalRemaining: journeys.reduce((sum, j) => sum + Number(j.remainingRevenueOpportunity), 0),
      totalForecast: journeys.reduce((sum, j) => sum + Number(j.forecastRevenue), 0)
    }
  },

  /**
   * Returns active risks that need immediate attention before booking.
   */
  async getJourneyRisks(workspaceId: string, customerId: string) {
    const journeys = await db.customerJourney.findMany({
      where: { 
        workspaceId, 
        customerId, 
        status: { in: ["active", "at_risk"] },
        healthState: { in: ["critical", "at_risk"] }
      }
    })

    return journeys.map(j => ({
      journeyName: j.name,
      riskLevel: j.healthState,
      recoveryAttempts: j.recoveryAttempts
    }))
  }
}
