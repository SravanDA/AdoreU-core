// AdoreU — Decision Engine Service V2
// Purpose: Synthesizes Risks, Growth Signals, and Retention data to propose the single highest-leverage tactical decision for the day.
// Formula: Leverage = (Impact * Revenue * Confidence * Urgency) / Effort

import type { BusinessDecision, BusinessRisk, GrowthIntelligence, RetentionIntelligence } from "../types/business.types"
import { db } from "@/lib/db"

export const decisionEngineService = {

  async getTopDecision(
    workspaceId: string,
    risks: BusinessRisk[],
    retention: RetentionIntelligence,
    growth: GrowthIntelligence
  ): Promise<BusinessDecision | null> {
    
    const candidates: BusinessDecision[] = []

    const urgencyWeight = { immediate: 1.5, soon: 1.2, planned: 1.0 }

    // Fetch decisions that are already being worked on or snoozed
    const activeRecords = await db.businessDecisionRecord.findMany({
      where: {
        workspaceId,
        status: { in: ["waiting_for_outcome", "snoozed"] }
      }
    })
    const trackedSourceIds = new Set(activeRecords.map(r => r.sourceId))

    // Calculate Average Daily Revenue (ADR)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const invoices = await db.invoice.aggregate({
      where: { workspaceId, status: "paid", finalizedAt: { gte: thirtyDaysAgo } },
      _sum: { amountPaid: true }
    })
    const adr = (Number(invoices._sum.amountPaid || 0)) / 30 || 500

    // 1. Evaluate Risks
    const topRisk = risks.length > 0 ? risks[0] : null
    if (topRisk && (topRisk.severity === "critical" || topRisk.severity === "high")) {
      let recommendedAction: BusinessDecision["recommendedAction"] = { type: "workflow", medium: "custom", label: "Review" }
      
      if (topRisk.category === "capacity") {
        recommendedAction = { type: "schedule", medium: "adjust", label: "Manage Schedule" }
      } else if (topRisk.category === "staff") {
        recommendedAction = { type: "schedule", medium: "adjust", label: "Block Recovery Time" }
      }

      const estimatedImpact = Math.round((topRisk.impact / 100) * adr * 7) // 7 days impact
      const confidence = topRisk.confidence / 100
      const effortMinutes = 15 // Managing schedule takes some time
      const urgencyMult = urgencyWeight["immediate"]
      
      // Leverage = Impact * Confidence * Urgency / Effort
      const leverageScore = (estimatedImpact * confidence * urgencyMult) / effortMinutes

      candidates.push({
        id: `dec_risk_${topRisk.id}`,
        sourceType: "risk",
        sourceId: topRisk.id,
        title: `Mitigate ${topRisk.category} risk: ${topRisk.title}`,
        description: topRisk.description,
        reasoning: `This risk requires immediate attention to prevent operational disruption.`,
        estimatedImpact,
        effortMinutes,
        confidence: topRisk.confidence,
        leverageScore,
        category: topRisk.category === "capacity" ? "operations" : topRisk.category === "staff" ? "team" : "operations",
        timeHorizon: "today",
        urgency: "immediate",
        status: "proposed",
        proposedAt: new Date().toISOString(),
        recommendedAction,
        successCriteria: {
          eventType: "appointment.completed",
          windowDays: 7
        }
      })
    }

    // Filter out topRisk if tracked
    if (topRisk && trackedSourceIds.has(topRisk.id)) {
      candidates.pop() // remove the risk we just added
    }

    // 2. Evaluate Retention (Overdue VIPs / At Risk)
    if (retention.topAtRiskCustomers.length > 0) {
      const topAtRisk = retention.topAtRiskCustomers.find(c => c.isVip) || retention.topAtRiskCustomers[0]
      if (topAtRisk) {
        const estimatedImpact = topAtRisk.potentialAnnualValue
        const confidence = 0.8 // High confidence for personal outreach
        const effortMinutes = 2 // 1 WhatsApp message
        const urgency = topAtRisk.riskLevel === "overdue" ? "immediate" : "soon"
        const urgencyMult = urgencyWeight[urgency]
        
        // High leverage because effort is extremely low (2 mins)
        const leverageScore = (1.0 * estimatedImpact * confidence * urgencyMult) / effortMinutes

        candidates.push({
          id: `dec_retention_${topAtRisk.id}`,
          sourceType: "opportunity",
          sourceId: topAtRisk.id,
          title: `Recover At-Risk Customer: ${topAtRisk.name.split(" ")[0]}`,
          description: `${topAtRisk.name} is ${topAtRisk.lastVisitDaysAgo} days since their last visit. They usually visit every ${topAtRisk.expectedRhythmDays} days.`,
          reasoning: `Recovering this customer protects ₹${topAtRisk.potentialAnnualValue.toLocaleString("en-IN")} in annual revenue. Personal outreach takes just 2 minutes.`,
          estimatedImpact,
          effortMinutes,
          confidence: confidence * 100,
          leverageScore,
          category: "retention",
          timeHorizon: "this_week",
          urgency,
          status: "proposed",
          proposedAt: new Date().toISOString(),
          recommendedAction: {
            type: "communication",
            medium: "whatsapp",
            label: "Message Guest",
            phone: topAtRisk.phone,
            customerId: topAtRisk.id
          },
          successCriteria: {
            eventType: "appointment.booked",
            targetId: topAtRisk.id,
            windowDays: 7,
            requiredCount: 1
          }
        })

        if (trackedSourceIds.has(topAtRisk.id)) {
          candidates.pop()
        }
      }
    }

    // 3. Evaluate Growth Signals
    if (growth.topGrowthRisk) {
      const estimatedImpact = Math.round(((100 - growth.growthScore) / 100) * adr * 30) // 30 days of revenue impact
      const confidence = 0.6
      const effortMinutes = 30 // Setting up a campaign takes time
      const urgencyMult = urgencyWeight["planned"]
      
      const leverageScore = (estimatedImpact * confidence * urgencyMult) / effortMinutes

      candidates.push({
        id: `dec_growth_risk`,
        sourceType: "signal",
        title: "Address Growth Bottleneck",
        description: growth.topGrowthRisk,
        reasoning: "Addressing this growth risk stabilizes your new customer acquisition pipeline.",
        estimatedImpact,
        effortMinutes,
        confidence: confidence * 100,
        leverageScore,
        category: "growth",
        timeHorizon: "this_month",
        urgency: "planned",
        status: "proposed",
        proposedAt: new Date().toISOString(),
        recommendedAction: {
          type: "campaign",
          medium: "promote",
          label: "Run Campaign"
        },
        successCriteria: {
          eventType: "campaign.launched",
          windowDays: 30
        }
      })
      
      if (trackedSourceIds.has("global_growth")) {
        candidates.pop()
      }
    }

    if (candidates.length === 0) return null

    // Sort candidates by Leverage Score descending
    candidates.sort((a, b) => b.leverageScore - a.leverageScore)

    return candidates[0]
  }
}
