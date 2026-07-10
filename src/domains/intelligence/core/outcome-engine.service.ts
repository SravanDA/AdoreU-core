// AdoreU — Outcome Engine Service
// Track B: Evaluates goals to calculate pace deficits and creates execution plans via Capability Selection

import { db } from "@/lib/db"
import type { GoalMetric } from "../types/pipeline.types"
import { differenceInDays, endOfDay, endOfWeek, endOfMonth, endOfQuarter, endOfYear } from "date-fns"

export interface OutcomeEngineResult {
  goalId: string
  metric: GoalMetric
  currentValue: number
  targetValue: number
  gapAmount: number
  daysRemaining: number
  dailyRunRate: number        // What we need per day to hit target
  currentPace: number         // What we're actually doing per day
  paceDeficit: number         // dailyRunRate - currentPace (if positive, at risk)
  executionPlan: {
    horizon: "today" | "this_week" | "this_month"
    capabilities: string[]    // Which capabilities can close the gap
    recommendedActions: string[] // Specific decision codes to prioritize
    confidenceOfHitting: number  // 0-100%
  }
}

export const outcomeEngineService = {
  /**
   * Generates comprehensive outcome analysis for all active goals in a workspace.
   */
  async analyzeAllGoals(workspaceId: string): Promise<OutcomeEngineResult[]> {
    const goals = await db.businessGoal.findMany({ where: { workspaceId } })
    const results: OutcomeEngineResult[] = []

    for (const goal of goals) {
      results.push(await this.analyzeGoal(workspaceId, goal.id))
    }

    return results
  },

  /**
   * Calculates the exact gap and required pace for a single goal.
   */
  async analyzeGoal(workspaceId: string, goalId: string): Promise<OutcomeEngineResult> {
    const goal = await db.businessGoal.findUnique({ where: { id: goalId } })
    if (!goal) throw new Error("Goal not found")

    const today = new Date()
    let endDate = endOfMonth(today)
    if (goal.timeHorizon === "daily") endDate = endOfDay(today)
    else if (goal.timeHorizon === "weekly") endDate = endOfWeek(today)
    else if (goal.timeHorizon === "quarterly") endDate = endOfQuarter(today)
    else if (goal.timeHorizon === "yearly") endDate = endOfYear(today)

    const daysRemaining = Math.max(1, differenceInDays(endDate, today))
    
    const target = Number(goal.target)
    const current = Number(goal.currentValue)
    const gapAmount = Math.max(0, target - current)
    
    const totalDays = Math.max(1, differenceInDays(endDate, new Date(goal.createdAt)))
    const daysElapsed = totalDays - daysRemaining

    const dailyRunRate = gapAmount / daysRemaining
    const currentPace = daysElapsed > 0 ? current / daysElapsed : 0
    const paceDeficit = Math.max(0, dailyRunRate - currentPace)

    // Capability Selection Heuristics
    const capabilities: string[] = []
    const recommendedActions: string[] = []
    let confidence = goal.isOnTrack ? 85 : 40

    if (goal.metric === "revenue") {
      capabilities.push("campaigns", "pricing", "upsell")
      if (paceDeficit > 0) {
        recommendedActions.push("LAUNCH_FLASH_CAMPAIGN", "RECOVERY_SAME_DAY_AVAILABILITY")
      }
    } else if (goal.metric === "retention_rate") {
      capabilities.push("communication", "booking")
      recommendedActions.push("RETENTION_VIP_OUTREACH", "RECOVERY_AT_RISK_GUEST")
    }

    // Determine horizon based on urgency
    let horizon: "today" | "this_week" | "this_month" = "this_month"
    if (goal.urgencyLevel >= 2 || daysRemaining <= 7) horizon = "this_week"
    if (goal.urgencyLevel === 3 || daysRemaining <= 2) horizon = "today"

    const result: OutcomeEngineResult = {
      goalId: goal.id,
      metric: goal.metric as GoalMetric,
      currentValue: current,
      targetValue: target,
      gapAmount,
      daysRemaining,
      dailyRunRate,
      currentPace,
      paceDeficit,
      executionPlan: {
        horizon,
        capabilities,
        recommendedActions,
        confidenceOfHitting: confidence
      }
    }

    // Persist Execution Plan
    await db.goalExecutionPlan.create({
      data: {
        workspaceId,
        goalId: goal.id,
        horizon: result.executionPlan.horizon,
        planPayload: result.executionPlan as any,
        confidenceScore: result.executionPlan.confidenceOfHitting,
        expiresAt: endOfDay(today) // Plans are regenerated daily
      }
    })

    return result
  }
}
