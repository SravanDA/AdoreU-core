// AdoreU — Today Domain: Snoozed Action Repository
// Owner: today domain
// Rule: Manages server-side snooze state for actions to persist across sessions.

import { db } from "@/lib/db"

export const snoozedActionRepository = {
  /**
   * Returns IDs of all currently active snoozed actions for this user.
   * "Active" means snoozedUntil is in the future.
   * Actions where snoozedUntil has elapsed are naturally excluded and will resurface.
   *
   * Indexes used:
   *   SnoozedAction(workspaceId, userId, snoozedUntil)
   */
  async getActiveIds(workspaceId: string, userId: string): Promise<string[]> {
    const now = new Date()
    
    const active = await db.snoozedAction.findMany({
      where: {
        workspaceId,
        userId,
        snoozedUntil: { gt: now }
      },
      select: { actionId: true }
    })

    return active.map(a => a.actionId)
  },

  /**
   * Records a snooze for an action.
   * If already snoozed, increments snoozeCount.
   */
  async snooze(
    workspaceId: string, 
    userId: string, 
    actionId: string, 
    snoozedUntil: Date
  ): Promise<{ snoozeCount: number }> {
    const result = await db.snoozedAction.upsert({
      where: {
        actionId_userId: { actionId, userId }
      },
      create: {
        workspaceId,
        userId,
        actionId,
        snoozedUntil,
        snoozeCount: 1
      },
      update: {
        snoozedAt: new Date(),
        snoozedUntil,
        snoozeCount: { increment: 1 }
      }
    })

    return { snoozeCount: result.snoozeCount }
  },

  /**
   * Reads the current snooze count to enforce the max-snooze rule (3 strikes).
   */
  async getSnoozeCount(actionId: string, userId: string): Promise<number> {
    const record = await db.snoozedAction.findUnique({
      where: { actionId_userId: { actionId, userId } },
      select: { snoozeCount: true }
    })
    return record?.snoozeCount ?? 0
  }
}
