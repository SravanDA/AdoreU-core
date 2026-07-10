// AdoreU — Goal Progress Tracker Service
// Track B: Evaluates BusinessGoal records dynamically based on current metrics to determine 'isOnTrack' and 'urgencyLevel'

import { db } from "@/lib/db"
import type { BusinessGoal, GoalMetric } from "../types/pipeline.types"
import { differenceInDays, endOfDay, endOfWeek, endOfMonth, endOfQuarter, endOfYear } from "date-fns"

export interface GoalProgressState {
  goalId: string
  metric: GoalMetric
  progressPercent: number
  isOnTrack: boolean         // Will we hit target at current pace?
  urgencyLevel: 0 | 1 | 2 | 3  // 0=fine, 3=critical emergency
  daysRemaining: number
  recommendedFocus: string[] // Decision codes this goal needs today
}

// Maps metrics to the decisions that can directly move them
const GOAL_METRIC_TO_DECISION_CODES: Record<GoalMetric, string[]> = {
  revenue:         ["RECOVERY_SAME_DAY_AVAILABILITY", "LAUNCH_FLASH_CAMPAIGN", "UPSELL_PROMPT"],
  retention_rate:  ["RETENTION_VIP_OUTREACH", "RECOVERY_AT_RISK_GUEST", "REBOOK_PROMPT"],
  avg_bill:        ["RETAIL_RECOMMENDATION_PROMPT", "UPGRADE_SERVICE_PROMPT"],
  new_customers:   ["REFERRAL_CAMPAIGN", "WAITLIST_ACTIVATION"],
  utilization:     ["LAST_MINUTE_AVAILABILITY", "WAITLIST_FILL"],
  rebooking_rate:  ["REBOOK_PROMPT", "POST_VISIT_FOLLOWUP"],
  product_sales:   ["RETAIL_RECOMMENDATION_PROMPT", "LOW_STOCK_PROMOTER"],
}

export const goalProgressTrackerService = {
  /**
   * Evaluates all active goals for a workspace.
   * Returns a map of metric -> GoalProgressState.
   * Also persists the updated state to the DB for UI access.
   */
  async computeAll(workspaceId: string): Promise<Map<GoalMetric, GoalProgressState>> {
    const goals = await db.businessGoal.findMany({
      where: { workspaceId }
    })

    const stateMap = new Map<GoalMetric, GoalProgressState>()
    const today = new Date()

    for (const goal of goals) {
      // 1. Calculate Time Remaining
      let endDate = endOfMonth(today)
      if (goal.timeHorizon === "daily") endDate = endOfDay(today)
      else if (goal.timeHorizon === "weekly") endDate = endOfWeek(today)
      else if (goal.timeHorizon === "quarterly") endDate = endOfQuarter(today)
      else if (goal.timeHorizon === "yearly") endDate = endOfYear(today)

      const daysRemaining = Math.max(1, differenceInDays(endDate, today))

      // 2. Calculate Pace & On-Track Status
      // Current progress vs time elapsed
      const totalDays = Math.max(1, differenceInDays(endDate, new Date(goal.createdAt)))
      const daysElapsed = totalDays - daysRemaining
      const timeElapsedPercent = Math.min(100, (daysElapsed / totalDays) * 100)
      
      const target = Number(goal.target)
      const current = Number(goal.currentValue)
      const progressPercent = target > 0 ? Math.min(100, (current / target) * 100) : 0
      
      // If we are significantly behind the expected time percent, we are off track
      const isOnTrack = progressPercent >= (timeElapsedPercent * 0.9) // 10% buffer

      // 3. Calculate Urgency Level (0-3)
      let urgencyLevel = 0 as 0 | 1 | 2 | 3
      if (!isOnTrack) {
        if (daysRemaining <= 3) urgencyLevel = 3
        else if (daysRemaining <= 7) urgencyLevel = 2
        else urgencyLevel = 1
      }
      if (progressPercent >= 100) urgencyLevel = 0

      // 4. Generate Execution Note
      let executionNote = "On track to hit goal."
      if (urgencyLevel === 3) executionNote = "Critical: Immediate action required to close gap."
      else if (urgencyLevel === 2) executionNote = "Warning: Falling behind pace. Focus efforts this week."
      else if (urgencyLevel === 1) executionNote = "Notice: Slightly behind pace."

      // 5. Update DB
      await db.businessGoal.update({
        where: { id: goal.id },
        data: {
          isOnTrack,
          urgencyLevel,
          progressPercent,
          executionNote,
          lastEvaluatedAt: new Date()
        }
      })

      // 6. Map Output
      stateMap.set(goal.metric as GoalMetric, {
        goalId: goal.id,
        metric: goal.metric as GoalMetric,
        progressPercent,
        isOnTrack,
        urgencyLevel,
        daysRemaining,
        recommendedFocus: GOAL_METRIC_TO_DECISION_CODES[goal.metric as GoalMetric] || []
      })
    }

    return stateMap
  }
}
