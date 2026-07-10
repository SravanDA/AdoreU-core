import { db } from "@/lib/db"
import type { BusinessHealthScore, HealthStatus } from "../types/business.types"
import type { RevenueIntelligence } from "../types/business.types"
import type { RetentionIntelligence } from "../types/business.types"
import type { GrowthIntelligence } from "../types/business.types"

export const businessHealthService = {

  computeHealthScore(
    revenueData: RevenueIntelligence,
    retentionData: RetentionIntelligence,
    growthData: GrowthIntelligence
  ): BusinessHealthScore {
    // Calculate component percentiles (0-100) to find strength/concern
    const components = []

    const retentionPct = Math.max(0, Math.min(100, ((retentionData.retentionRate - 30) / 40) * 100))
    components.push({ name: "Retention", score: retentionPct, label: "Strong Retention", badLabel: "Weak Retention" })

    let revPct = 50
    if (revenueData.week.direction === "up") revPct += 30
    else if (revenueData.week.direction === "down") revPct -= 30
    if (revenueData.collectionRate >= 95) revPct += 20
    else if (revenueData.collectionRate < 80) revPct -= 20
    revPct = Math.max(0, Math.min(100, revPct))
    components.push({ name: "Revenue", score: revPct, label: "Revenue Growth", badLabel: "Declining Revenue" })

    const growthPct = growthData.growthScore
    components.push({ name: "Growth", score: growthPct, label: "Customer Acquisition", badLabel: "Stagnant Growth" })

    const margin = revenueData.estimatedProfit.estimatedMarginPercent
    let profPct = 50
    if (margin > 40) profPct = 100
    else if (margin > 20) profPct = 75
    else if (margin < 0) profPct = 0
    else profPct = (margin / 40) * 100
    profPct = Math.max(0, Math.min(100, profPct))
    components.push({ name: "Profitability", score: profPct, label: "High Margins", badLabel: "Thin Margins" })

    // Overall aggregate score
    const totalScore = components.reduce((acc, c) => acc + c.score, 0) / components.length

    let status: HealthStatus = "healthy"
    if (totalScore >= 85) status = "excellent"
    else if (totalScore >= 70) status = "healthy"
    else if (totalScore >= 55) status = "watch"
    else if (totalScore >= 40) status = "at_risk"
    else status = "critical"

    // Sort to find strength and concern
    components.sort((a, b) => b.score - a.score)
    const mainStrength = components[0].label
    const mainConcern = components[components.length - 1].badLabel

    return {
      status,
      mainStrength,
      mainConcern,
      computedAt: new Date().toISOString()
    }
  },

  // Legacy async wrapper kept for compatibility (e.g. snapshot cron)
  async getHealthScore(workspaceId: string): Promise<BusinessHealthScore> {
    const { revenueIntelligenceService } = await import("../engines/revenue-intelligence.service")
    const { retentionIntelligenceService } = await import("../engines/retention-intelligence.service")
    const { growthEngineService } = await import("../engines/growth-engine.service")
    const [revenueData, retentionData, growthData] = await Promise.all([
      revenueIntelligenceService.getRevenueIntelligence(workspaceId),
      retentionIntelligenceService.getRetentionIntelligence(workspaceId),
      growthEngineService.getGrowthIntelligence(workspaceId),
    ])
    return this.computeHealthScore(revenueData, retentionData, growthData)
  },

  async takeDailySnapshot(workspaceId: string) {
    const { revenueIntelligenceService } = await import("../engines/revenue-intelligence.service")
    const { retentionIntelligenceService } = await import("../engines/retention-intelligence.service")
    const { capacityIntelligenceService } = await import("../engines/capacity-intelligence.service")
    const { operationalExcellenceService } = await import("../engines/operational-excellence.service")

    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000)
    const [
      revenueData,
      retentionData,
      capacityData,
      operationalData,
      feedbackAgg,
    ] = await Promise.all([
      revenueIntelligenceService.getRevenueIntelligence(workspaceId),
      retentionIntelligenceService.getRetentionIntelligence(workspaceId),
      capacityIntelligenceService.getCapacityIntelligence(workspaceId),
      operationalExcellenceService.getOperationalExcellence(workspaceId),
      db.feedback.aggregate({
        where: { workspaceId, createdAt: { gte: thirtyDaysAgo } },
        _avg: { rating: true },
      }),
    ])
    const { growthEngineService } = await import("../engines/growth-engine.service")
    const growthData = await growthEngineService.getGrowthIntelligence(workspaceId)
    const healthStatus = this.computeHealthScore(revenueData, retentionData, growthData)


    const reputationScore = feedbackAgg._avg.rating ? Math.round((feedbackAgg._avg.rating / 5) * 100) : 0
    
    const totalBreakdown = revenueData.breakdown.services + revenueData.breakdown.products + revenueData.breakdown.memberships + revenueData.breakdown.packages
    const diversityCount = [revenueData.breakdown.services, revenueData.breakdown.products, revenueData.breakdown.memberships, revenueData.breakdown.packages].filter(v => v > 0).length
    const revenueQualityScore = totalBreakdown > 0
      ? Math.round(Math.min(100, (diversityCount / 4) * 60 + (revenueData.collectionRate / 100) * 40))
      : 0

    const retentionScore = Math.round(Math.max(0, Math.min(100, retentionData.retentionRate)))
    const rebookingScore = Math.round(Math.max(0, Math.min(100, retentionData.rebookingRate)))
    const teamScore = Math.round(Math.max(0, Math.min(100, capacityData.utilizationPercent)))
    const opsScore = Math.round(Math.max(0, Math.min(100, operationalData.appointmentCompletionRate)))

    const overallScore = Math.round((retentionScore + rebookingScore + teamScore + reputationScore + revenueQualityScore + opsScore) / 6)

    await db.healthSnapshot.create({
      data: {
        workspaceId,
        type: "business",
        score: overallScore,
        status: healthStatus.status,
        factors: {
          Relationships: retentionScore,
          Rebooking: rebookingScore,
          Team: teamScore,
          Reputation: reputationScore,
          "Revenue Quality": revenueQualityScore,
          Operations: opsScore
        },
        snapshotAt: new Date()
      }
    })
  }
}
