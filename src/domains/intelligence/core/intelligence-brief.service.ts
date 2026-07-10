// AdoreU — Intelligence Brief Service
// Track B: Generates Daily, Weekly, and Monthly business briefs for the owner

import { db } from "@/lib/db"
import { goalProgressTrackerService, type GoalProgressState } from "./goal-progress-tracker.service"
import { businessCoachService } from "../engines/business-coach.service"
import type { BusinessDecision } from "../types/pipeline.types"

export interface TodayMission {
  headline: string          // "₹1.2L goal gap — close ₹18K today"
  topPriority: BusinessDecision | null // The one thing that matters most
  supportingActions: BusinessDecision[] // 2-3 additional actions
  goalProgress: GoalProgressState[]
  morningCoachNote: string  // AI-generated, personal tone
}

export const intelligenceBriefService = {
  /**
   * Generates the "Today's Mission" primitive which drives the new Dashboard V2.
   * This aggregates goals, insights, and the top horizons.
   */
  async generateTodayMission(
    workspaceId: string, 
    decisions: BusinessDecision[]
  ): Promise<TodayMission> {
    const goalStatesMap = await goalProgressTrackerService.computeAll(workspaceId)
    const goalStates = Array.from(goalStatesMap.values())
    
    // Find highest urgency goal
    const highestUrgencyGoal = goalStates.sort((a, b) => b.urgencyLevel - a.urgencyLevel)[0]

    let headline = "All goals on track. Focus on steady growth today."
    if (highestUrgencyGoal && highestUrgencyGoal.urgencyLevel > 0) {
      if (highestUrgencyGoal.metric === "revenue") {
        headline = `Revenue Alert: Close ₹${Math.round(highestUrgencyGoal.dailyRunRate * 1.5).toLocaleString()} today to get back on pace.`
      } else {
        headline = `Focus Required: ${highestUrgencyGoal.metric.replace('_', ' ')} is falling behind pace.`
      }
    }

    // Filter decisions for "today" horizon
    const todayDecisions = decisions
      .filter(d => d.horizon === "today")
      .sort((a, b) => b.confidence - a.confidence)

    const topPriority = todayDecisions.length > 0 ? todayDecisions[0] : null
    const supportingActions = todayDecisions.slice(1, 4)

    // Generate quick coach note
    const coachInsights = await businessCoachService.generateInsights(workspaceId)
    let morningCoachNote = "Good morning. Traffic is looking steady today. Take a moment to connect with your VIPs."
    if (coachInsights.length > 0) {
      morningCoachNote = `Good morning. ${coachInsights[0].headline}. ${coachInsights[0].context} Let's address this today.`
    }

    const mission = {
      headline,
      topPriority,
      supportingActions,
      goalProgress: goalStates,
      morningCoachNote
    }

    return mission
  }
}
