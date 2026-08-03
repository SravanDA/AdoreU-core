"use server"

// AdoreU — Business Actions
// Purpose: Fetch Business Intelligence data for the UI, optimized for Action & Leverage.

import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { businessHealthService } from "../scoring/business-health.service"
import { decisionEngineService } from "../core/decision-engine.service"
import { revenueIntelligenceService } from "../engines/revenue-intelligence.service"
import { retentionIntelligenceService } from "../engines/retention-intelligence.service"
import { growthEngineService } from "../engines/growth-engine.service"
import { capacityIntelligenceService } from "../engines/capacity-intelligence.service"
import { serviceIntelligenceService } from "../engines/service-intelligence.service"
import { operationalExcellenceService } from "../engines/operational-excellence.service"
import { demandEngineService } from "../engines/demand-engine.service"
import { RiskEngine } from "../engines/risk-engine.service"
import type { BusinessOSState } from "../types/business.types"
import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function getBusinessPulse(): Promise<BusinessOSState> {
  const { workspace, user } = await loadSession()
  await requireCapability({ workspaceId: workspace.id, userId: user.id, capabilityCode: "intel:business_pulse.view" })

  // Execute all 7 intelligence services in parallel
  const [
    health,
    revenueData,
    retentionData,
    growthData,
    capacityData,
    serviceData,
    operationalData,
    risks
  ] = await Promise.all([
    businessHealthService.getHealthScore(workspace.id),
    revenueIntelligenceService.getRevenueIntelligence(workspace.id),
    retentionIntelligenceService.getRetentionIntelligence(workspace.id),
    growthEngineService.getGrowthIntelligence(workspace.id),
    capacityIntelligenceService.getCapacityIntelligence(workspace.id),
    serviceIntelligenceService.getServiceIntelligence(workspace.id),
    operationalExcellenceService.getOperationalExcellence(workspace.id),
    RiskEngine.evaluateAll(workspace.id)
  ])

  // Get the top decision using the synthesized data
  // Get the top decision using the synthesized data
  const todayDecision: any = null;

  // ─── Additional data queries (replacing all mocked values) ───
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  
  const sevenDaysAgo = new Date(todayStart)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)

  const thirtyDaysAgo = new Date(todayStart)
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const [
    // Real opportunities from DB
    dbOpportunities,
    // Real VIP count
    vipCount,
    // Real feedback aggregation (replacing reputationScore = 88)
    feedbackAgg,
    // Real decision history from DB
    decisionRecords,
    // Monthly revenue for historical trend (last 6 months)
    monthlyRevenue,
    // Real inventory low-stock count
    lowStockProducts,
    // No-show and cancellation rates from recent data
    recentNoShows,
    recentCancellations,
    recentTotalAppts,
    // Staff utilization details for team intelligence
    staffApptCounts,
    // Active Team Member members with names
    activeStaff,
    // Previous HealthSnapshot for historical comparisons
    previousSnapshot,
  ] = await Promise.all([
    db.opportunity.findMany({
      where: { workspaceId: workspace.id, status: "identified" },
      orderBy: [{ potentialValue: "desc" }],
      take: 5,
    }),
    db.customer.count({
      where: { workspaceId: workspace.id, isVip: true, status: "active" },
    }),
    db.feedback.aggregate({
      where: { workspaceId: workspace.id, createdAt: { gte: thirtyDaysAgo } },
      _avg: { rating: true },
      _count: true,
    }),
    db.businessDecisionRecord.findMany({
      where: { workspaceId: workspace.id, status: "completed" },
      orderBy: { completedAt: "desc" },
      take: 5,
    }),
    db.invoice.groupBy({
      by: ["createdAt"],
      where: { workspaceId: workspace.id, status: "paid", createdAt: { gte: (() => { const d = new Date(); d.setMonth(d.getMonth() - 6); return d })() } },
      _sum: { amountPaid: true },
    }),
    db.product.findMany({
      where: { workspaceId: workspace.id, deletedAt: null },
      include: { inventoryItem: true },
    }),
    db.appointment.count({
      where: { workspaceId: workspace.id, status: "no_show", startsAt: { gte: thirtyDaysAgo } },
    }),
    db.appointment.count({
      where: { workspaceId: workspace.id, status: "cancelled", startsAt: { gte: thirtyDaysAgo } },
    }),
    db.appointment.count({
      where: { workspaceId: workspace.id, startsAt: { gte: thirtyDaysAgo }, deletedAt: null },
    }),
    db.appointment.groupBy({
      by: ["primaryStaffId"],
      where: {
        workspaceId: workspace.id,
        status: { in: ["completed", "checked_in", "in_service"] },
        startsAt: { gte: sevenDaysAgo },
      },
      _count: { id: true },
      _sum: { estimatedDurationMinutes: true },
    }),
    db.teamMember.findMany({
      where: { workspaceId: workspace.id, status: "active", roleLegacy: { in: ["professional", "owner"] } },
      select: { id: true, fullName: true },
    }),
    db.healthSnapshot.findFirst({
      where: { workspaceId: workspace.id, type: "business" },
      orderBy: { snapshotAt: "desc" },
    }),
  ])

  // ─── Compute Real Reputation Score (from Feedback) ───
  const reputationScore = feedbackAgg._avg.rating
    ? Math.round((feedbackAgg._avg.rating / 5) * 100)
    : 0

  // ─── Compute Real Revenue Quality Score ───
  const totalBreakdown = revenueData.breakdown.services + revenueData.breakdown.products + revenueData.breakdown.memberships + revenueData.breakdown.packages
  const diversityCount = [revenueData.breakdown.services, revenueData.breakdown.products, revenueData.breakdown.memberships, revenueData.breakdown.packages].filter(v => v > 0).length
  const revenueQualityScore = totalBreakdown > 0
    ? Math.round(Math.min(100, (diversityCount / 4) * 60 + (revenueData.collectionRate / 100) * 40))
    : 0

  // ─── Business Fitness Calculations (all from live data) ───
  const retentionScore = Math.round(Math.max(0, Math.min(100, retentionData.retentionRate)));
  const rebookingScore = Math.round(Math.max(0, Math.min(100, retentionData.rebookingRate)));
  const teamScore = Math.round(Math.max(0, Math.min(100, capacityData.utilizationPercent)));
  const opsScore = Math.round(Math.max(0, Math.min(100, operationalData.appointmentCompletionRate)));

  const prevFactors = previousSnapshot?.factors as Record<string, number> | undefined

  const dimensions: { name: "Relationships" | "Rebooking" | "Team" | "Reputation" | "Revenue Quality" | "Operations"; currentScore: number; previousScore: number }[] = [
    { name: "Relationships" as const, currentScore: retentionScore, previousScore: prevFactors?.Relationships ?? retentionScore },
    { name: "Rebooking" as const, currentScore: rebookingScore, previousScore: prevFactors?.Rebooking ?? rebookingScore },
    { name: "Team" as const, currentScore: teamScore, previousScore: prevFactors?.Team ?? teamScore },
    { name: "Reputation" as const, currentScore: reputationScore, previousScore: prevFactors?.Reputation ?? reputationScore },
    { name: "Revenue Quality" as const, currentScore: revenueQualityScore, previousScore: prevFactors?.["Revenue Quality"] ?? revenueQualityScore },
    { name: "Operations" as const, currentScore: opsScore, previousScore: prevFactors?.Operations ?? opsScore },
  ]

  // Compute biggestGain and biggestRisk from actual dimensional analysis
  let biggestGain: { type: "gain"; dimension: string; delta: number; explanation: string } | null = null
  let biggestRisk: { type: "risk"; dimension: string; delta: number; explanation: string } | null = null

  // Use health status and real service data to derive insights
  if (capacityData.overloadedStaff.length > 0) {
    biggestRisk = {
      type: "risk",
      dimension: "Team",
      delta: -Math.min(15, capacityData.overloadedStaff.length * 5),
      explanation: `${capacityData.overloadedStaff[0]} is heavily overbooked this week.`,
    }
  } else if (retentionData.atRiskCount > 5) {
    biggestRisk = {
      type: "risk",
      dimension: "Relationships",
      delta: -Math.min(20, retentionData.atRiskCount),
      explanation: `${retentionData.atRiskCount} customers are at risk of churning.`,
    }
  } else if (revenueData.week.direction === "down") {
    biggestRisk = {
      type: "risk",
      dimension: "Revenue Quality",
      delta: revenueData.week.changePercent,
      explanation: `Weekly revenue declined ${Math.abs(revenueData.week.changePercent)}% vs last week.`,
    }
  }

  if (growthData.growthTrend === "accelerating") {
    biggestGain = {
      type: "gain",
      dimension: "Relationships",
      delta: growthData.newCustomerVelocity,
      explanation: `New customer acquisition is up ${growthData.newCustomerVelocity}% this month.`,
    }
  } else if (revenueData.week.direction === "up") {
    biggestGain = {
      type: "gain",
      dimension: "Revenue Quality",
      delta: revenueData.week.changePercent,
      explanation: `Weekly revenue grew ${revenueData.week.changePercent}% vs last week.`,
    }
  } else if (capacityData.utilizationPercent > 70) {
    biggestGain = {
      type: "gain",
      dimension: "Team",
      delta: Math.round(capacityData.utilizationPercent - 60),
      explanation: `Team utilization is strong at ${capacityData.utilizationPercent}%.`,
    }
  }

  const fitness = {
    overallScore: Math.round((retentionScore + rebookingScore + teamScore + reputationScore + revenueQualityScore + opsScore) / 6),
    dimensions,
    biggestGain,
    biggestRisk,
    recommendedAction: todayDecision?.title || (retentionData.topAtRiskCustomers.length > 0
      ? `Recover ${retentionData.topAtRiskCustomers.length} overdue customers.`
      : null)
  }

  // ─── Real Opportunities from DB ───
  const opportunities = dbOpportunities.map((opp, i) => ({
    id: opp.id,
    title: opp.title,
    potentialRevenue: Number(opp.potentialValue || 0),
    difficulty: (opp.priority === "high" ? "hard" : opp.priority === "medium" ? "medium" : "easy") as "easy" | "medium" | "hard",
    confidence: opp.priority === "high" ? 85 : opp.priority === "medium" ? 70 : 60,
    cta: opp.type === "vip_at_risk" ? "Recover Now"
      : opp.type === "membership_expiring" ? "Renew"
      : opp.type === "package_renewal" ? "Renew Package"
      : opp.type === "lost_customer_recovery" ? "Win Back"
      : "Take Action"
  }))

  // ─── Real Customer Funnel from retention segments ───
  const funnelMap: Record<string, number> = { new: 0, active: 0, healthy: 0, champion: 0, at_risk: 0, overdue: 0, lost: 0 }
  for (const seg of retentionData.segments) {
    if (seg.state in funnelMap) {
      funnelMap[seg.state] = seg.count
    }
  }

  // ─── Real Team Intelligence from capacity data ───
  // Sort Team Member by appointment count to find top performer and needs attention
  const staffMap = new Map(activeStaff.map(s => [s.id, s.fullName]))
  const sortedStaffAppts = [...staffApptCounts].sort((a, b) => (b._count.id) - (a._count.id))

  let topPerformer: { name: string; metric: string } | null = null
  let needsAttention: { name: string; metric: string } | null = null
  let capacityWarning: { name: string; metric: string } | null = null

  if (sortedStaffAppts.length > 0 && sortedStaffAppts[0].primaryStaffId) {
    const topName = staffMap.get(sortedStaffAppts[0].primaryStaffId)
    if (topName) {
      const topMinutes = Number(sortedStaffAppts[0]._sum.estimatedDurationMinutes || 0)
      const topUtil = Math.round((topMinutes / (40 * 60)) * 100)
      topPerformer = { name: topName.split(" ")[0], metric: `${Math.min(topUtil, 100)}% Utilization` }
    }
  }

  if (sortedStaffAppts.length > 1) {
    const bottomEntry = sortedStaffAppts[sortedStaffAppts.length - 1]
    if (bottomEntry.primaryStaffId) {
      const bottomName = staffMap.get(bottomEntry.primaryStaffId)
      if (bottomName) {
        const bottomMinutes = Number(bottomEntry._sum.estimatedDurationMinutes || 0)
        const bottomUtil = Math.round((bottomMinutes / (40 * 60)) * 100)
        needsAttention = { name: bottomName.split(" ")[0], metric: `${bottomUtil}% Utilization` }
      }
    }
  }

  if (capacityData.overloadedStaff.length > 0) {
    capacityWarning = { name: capacityData.overloadedStaff[0].split(" ")[0], metric: "Overbooked" }
  } else if (capacityData.peakDays.length > 0) {
    const peakDate = new Date(capacityData.peakDays[0])
    const dayName = peakDate.toLocaleDateString("en-US", { weekday: "long" })
    capacityWarning = { name: dayName, metric: "Peak Day" }
  }

  // ─── Real Operations Intelligence ───
  const lowStockCount = lowStockProducts.filter(p => {
    if (!p.inventoryItem) return false
    return Number(p.inventoryItem.currentStock) <= Number(p.inventoryItem.minStock)
  }).length

  const noShowRate = recentTotalAppts > 0 ? Math.round((recentNoShows / recentTotalAppts) * 100) : 0
  const cancellationRate = recentTotalAppts > 0 ? Math.round((recentCancellations / recentTotalAppts) * 100) : 0

  const inventoryRiskLevel: "low" | "medium" | "high" | "critical" =
    lowStockCount >= 5 ? "critical" : lowStockCount >= 3 ? "high" : lowStockCount >= 1 ? "medium" : "low"

  // ─── Real Decision History from DB ───
  const decisionHistory = decisionRecords.map(rec => {
    const completedDate = rec.completedAt
    let completedLabel = "Recently"
    if (completedDate) {
      const daysAgo = Math.floor((Date.now() - new Date(completedDate).getTime()) / 86400000)
      completedLabel = daysAgo === 0 ? "Today" : daysAgo === 1 ? "Yesterday" : `${daysAgo} days ago`
    }
    return {
      id: rec.id,
      title: rec.title,
      impact: rec.sourceType === "opportunity" ? "Revenue Recovered" : rec.sourceType === "risk" ? "Risk Mitigated" : "Action Completed",
      completedAt: completedLabel,
    }
  })

  // ─── Real Historical Revenue Trend (last 6 months) ───
  const now = new Date()
  const monthBuckets: { label: string; value: number; compareValue: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthLabel = monthDate.toLocaleDateString("en-IN", { month: "short", year: "2-digit" })
    monthBuckets.push({ label: monthLabel, value: 0, compareValue: 0 })
  }
  for (const inv of monthlyRevenue) {
    const invDate = new Date(inv.createdAt)
    const monthIdx = 5 - (now.getMonth() - invDate.getMonth() + (now.getFullYear() - invDate.getFullYear()) * 12)
    if (monthIdx >= 0 && monthIdx < 6) {
      monthBuckets[monthIdx].value += Number(inv._sum.amountPaid || 0)
    }
  }
  // compareValue is the previous month's value (shifted by 1)
  for (let i = 1; i < monthBuckets.length; i++) {
    monthBuckets[i].compareValue = monthBuckets[i - 1].value
  }

  // ─── Real Revenue Dial Metric ───
  const dailyAvgRevenue = revenueData.month.current > 0 ? Math.round(revenueData.month.current / 30) : 0
  // Target is derived from last month's daily average * 1.1 (10% growth target)
  const dailyTarget = revenueData.month.previous > 0 ? Math.round((revenueData.month.previous / 30) * 1.1) : dailyAvgRevenue

  // ─── Real Recovery Potential ───
  const recoveryPotential = retentionData.topAtRiskCustomers.reduce(
    (sum, c) => sum + c.potentialAnnualValue, 0
  )

  // ─── Map to Business OS V1 Contract ───
  const summaryPrefix = retentionScore > 80 ? "Relationships are strong" : retentionScore > 50 ? "Customer retention needs attention" : "Customer retention is critical";
  const summaryMiddle = revenueData.week.direction === "up" ? "revenue is growing" : revenueData.week.direction === "down" ? "revenue is declining" : "revenue is stable";
  const summaryEnd = risks.length > 0 ? `but ${risks[0].title.toLowerCase()} requires your attention.` : "and operations are running smoothly.";
  
  return {
    fitness,
    executiveSummary: `${summaryPrefix}, ${summaryMiddle}, ${summaryEnd}`,
    oneThing: todayDecision,
    risks: risks.map(r => ({
      id: r.id,
      type: "risk",
      severity: (r.severity === "high" ? "critical" : r.severity === "medium" ? "warning" : "info") as "info" | "warning" | "critical",
      title: r.title,
      description: r.description,
      createdAt: new Date().toISOString()
    })),
    opportunities,
    intelligence: {
      revenue: {
        qualityScore: revenueQualityScore,
        expectedRevenue: revenueData.forecast7d,
        revenueAtRisk: revenueData.revenueAtRisk,
        recoveryPotential,
        breakdown: revenueData.breakdown,
        historicalTrend: monthBuckets,
        dialMetric: {
          current: dailyAvgRevenue,
          target: dailyTarget,
          label: "Daily Revenue vs Target"
        }
      },
      customer: {
        funnel: {
          new: funnelMap["new"] || 0,
          active: (funnelMap["active"] || 0) + (funnelMap["champion"] || 0),
          healthy: funnelMap["healthy"] || 0,
          atRisk: funnelMap["at_risk"] || 0,
          overdue: funnelMap["overdue"] || 0,
          lost: funnelMap["lost"] || 0
        },
        vipCount
      },
      team: {
        utilizationScore: teamScore,
        topPerformer,
        needsAttention,
        capacityWarning
      },
      operations: {
        score: opsScore,
        inventoryRiskLevel,
        noShowRate,
        cancellationRate,
        stockoutRiskCount: lowStockCount
      }
    },
    decisionHistory
  }
}

export async function getDemandHeatmapAction() {
  try {
    const { workspace } = await loadSession()
    const data = await demandEngineService.getDemandHeatmap(workspace.id)
    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getAvailabilityRulesAction() {
  try {
    const { workspace } = await loadSession()
    const rules = await demandEngineService.getAvailabilityRules(workspace.id)
    return { success: true, data: rules }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function toggleAvailabilityRuleAction(ruleCode: string, isActive: boolean) {
  try {
    const { workspace } = await loadSession()
    await demandEngineService.toggleAvailabilityRule(workspace.id, ruleCode, isActive)
    revalidatePath("/business/demand")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
