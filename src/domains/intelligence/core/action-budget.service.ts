import { db } from "@/lib/db"

export class ActionBudgetService {
  /**
   * Checks if the workspace has exceeded its daily AI action limit.
   * Called before proposing or executing any AI action.
   */
  static async checkBudget(workspaceId: string): Promise<{ allowed: boolean, remaining: number }> {
    const settings = await db.workspaceSettings.findUnique({
      where: { workspaceId }
    })

    if (!settings || !settings.aiEnabled) {
      return { allowed: false, remaining: 0 }
    }

    const dailyLimit = settings.aiDailyActionLimit || 50

    // Count how many actions have been executed today
    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)

    const actionsToday = await db.aIDecisionLog.count({
      where: {
        workspaceId,
        createdAt: { gte: startOfDay }
      }
    })

    const remaining = Math.max(0, dailyLimit - actionsToday)

    return {
      allowed: remaining > 0,
      remaining
    }
  }

  /**
   * Requires budget to continue, throws if exceeded.
   */
  static async requireBudget(workspaceId: string) {
    const budget = await this.checkBudget(workspaceId)
    if (!budget.allowed) {
      throw new Error("Daily AI action budget exceeded. Please upgrade your plan or increase limits.")
    }
  }
}
