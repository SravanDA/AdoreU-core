// AdoreU — Business Coach Service
// Track B: Insight-to-Execution Pipeline. Translates raw metrics into actionable insights contextualized by benchmarks.

import { db } from "@/lib/db"
import { INDUSTRY_BENCHMARKS, type BusinessType } from "@/lib/benchmarks"
import { goalProgressTrackerService } from "../core/goal-progress-tracker.service"
import type { GoalMetric } from "../types/pipeline.types"

export interface CoachInsight {
  id: string
  category: "revenue" | "retention" | "team" | "inventory" | "growth"
  headline: string           // e.g. "You're losing ₹1.8L/quarter to churn"
  context: string            // Why this matters right now
  benchmark?: string         // "Industry average: 45%"
  impact: {
    currency: number         // ₹ impact if addressed
    customers: number        // Number of customers affected
    timeHorizon: string      // "Over 90 days"
  }
  goalLink?: string          // Which BusinessGoal this serves
  memorySupportedBy?: string // "Based on 3 similar campaigns in your history"
  action: {
    label: string
    decisionCode: string
    estimatedEffort: number  // minutes
    estimatedROI: number     // ₹
  }
}

export const businessCoachService = {
  /**
   * Evaluates the current state of the workspace against industry benchmarks
   * and generates actionable insights if the workspace is underperforming.
   */
  async generateInsights(workspaceId: string): Promise<CoachInsight[]> {
    const workspace = await db.workspace.findUnique({ where: { id: workspaceId } })
    if (!workspace) return []

    const businessType = (workspace.type as BusinessType) || "salon"
    const benchmarks = INDUSTRY_BENCHMARKS[businessType]
    
    // Evaluate goals to find where they are struggling
    const goalStates = await goalProgressTrackerService.computeAll(workspaceId)
    
    const insights: CoachInsight[] = []

    // 1. Retention Insight
    // TODO: In production, compute actual retention from DB. Using mocked metric for MVP logic.
    const currentRetention = 28 // Mocked: 28%
    if (currentRetention < benchmarks.retention90Day) {
      const gap = benchmarks.retention90Day - currentRetention
      // Assuming 500 customers, losing gap% of them
      const customersLost = Math.floor(500 * (gap / 100))
      const revenueLost = customersLost * benchmarks.avgBillINR

      const retentionGoal = Array.from(goalStates.values()).find(g => g.metric === "retention_rate")

      insights.push({
        id: `coach_retention_${Date.now()}`,
        category: "retention",
        headline: `You're losing ₹${revenueLost.toLocaleString("en-IN")}/quarter to churn`,
        context: `${currentRetention}% of customers are coming back. At your current rate, you're bleeding repeat revenue.`,
        benchmark: `Industry average for ${businessType}s: ${benchmarks.retention90Day}%`,
        impact: {
          currency: revenueLost,
          customers: customersLost,
          timeHorizon: "Over 90 days"
        },
        goalLink: retentionGoal?.goalId,
        action: {
          label: "Launch 90-Day Rebooking Campaign",
          decisionCode: "RETENTION_VIP_OUTREACH",
          estimatedEffort: 5,
          estimatedROI: revenueLost * 0.3 // Assume we can recover 30%
        }
      })
    }

    // 2. Utilization Insight
    const currentUtilization = 55 // Mocked: 55%
    if (currentUtilization < benchmarks.utilizationRate) {
      const utilizationGoal = Array.from(goalStates.values()).find(g => g.metric === "utilization")
      
      insights.push({
        id: `coach_utilization_${Date.now()}`,
        category: "team",
        headline: `Staff capacity is ${benchmarks.utilizationRate - currentUtilization}% under-utilized`,
        context: `Empty chairs are perishable inventory. You have immediate availability that isn't being marketed.`,
        benchmark: `Industry average for ${businessType}s: ${benchmarks.utilizationRate}%`,
        impact: {
          currency: 15000,
          customers: 10,
          timeHorizon: "This week"
        },
        goalLink: utilizationGoal?.goalId,
        action: {
          label: "Publish Last Minute Availability",
          decisionCode: "LAST_MINUTE_AVAILABILITY",
          estimatedEffort: 3,
          estimatedROI: 12000
        }
      })
    }

    return insights
  },

  /**
   * Generates a weekly narrative coaching note.
   */
  async generateWeeklyCoaching(workspaceId: string): Promise<string> {
    const insights = await this.generateInsights(workspaceId)
    if (insights.length === 0) {
      return "You're beating industry benchmarks across the board. Maintain pace."
    }

    const primaryInsight = insights[0]
    return `Your primary focus this week must be ${primaryInsight.category}. ${primaryInsight.headline}. By executing the recommended action, you can expect an ROI of ₹${primaryInsight.action.estimatedROI.toLocaleString("en-IN")}.`
  }
}
