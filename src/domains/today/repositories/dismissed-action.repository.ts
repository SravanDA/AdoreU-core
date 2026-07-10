// AdoreU — Today Domain: Dismissed Action Repository
// Owner: today domain
// Rule: Tracks permanent dismissals for today. Clears at workspace midnight.

import { db } from "@/lib/db"
import type { TodayDismissReason } from "@prisma/client"

export const dismissedActionRepository = {
  /**
   * Returns IDs of all dismissed actions for this user today.
   * "Active" dismissals are those where expiresAt (next midnight) is in the future.
   *
   * Indexes used:
   *   DismissedAction(workspaceId, userId, expiresAt)
   */
  async getTodayIds(workspaceId: string, userId: string): Promise<string[]> {
    const now = new Date()
    
    const active = await db.dismissedAction.findMany({
      where: {
        workspaceId,
        userId,
        expiresAt: { gt: now }
      },
      select: { actionId: true }
    })

    return active.map(a => a.actionId)
  },

  /**
   * Records a permanent dismissal for an action today.
   */
  async dismiss(
    workspaceId: string, 
    userId: string, 
    actionId: string, 
    reason: TodayDismissReason,
    expiresAt: Date
  ): Promise<void> {
    await db.dismissedAction.upsert({
      where: {
        actionId_userId: { actionId, userId }
      },
      create: {
        workspaceId,
        userId,
        actionId,
        reason,
        expiresAt
      },
      update: {
        reason,
        dismissedAt: new Date(),
        expiresAt
      }
    })
  },

  /**
   * Deletes a dismissal record (used for the 5-second "Undo" window).
   */
  async undoDismiss(actionId: string, userId: string): Promise<void> {
    try {
      await db.dismissedAction.delete({
        where: { actionId_userId: { actionId, userId } }
      })
    } catch (e) {
      // Ignore if it doesn't exist
    }
  }
}
