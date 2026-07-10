import { db } from "@/lib/db"
import { PreparedActionService } from "./prepared-action.service"

export class ApprovalQueueService {
  static async getQueueForRole(workspaceId: string, role: string) {
    // Basic implementation - we can add role-based filtering later
    // e.g. managers see everything, receptionists only see rebook actions
    return PreparedActionService.getPending(workspaceId)
  }

  static async autoExpireActions() {
    // Find all pending actions that have expired
    const expiredActions = await db.preparedAction.findMany({
      where: {
        status: "pending",
        expiresAt: { lte: new Date() }
      }
    })

    // Mark them as expired
    for (const action of expiredActions) {
      await db.preparedAction.update({
        where: { id: action.id },
        data: { status: "expired" }
      })

      // Find inbox items for this action and mark them dismissed
      const inboxItems = await db.inboxItem.findMany({
        where: { type: 'approval', status: 'open' }
      })
      for (const item of inboxItems) {
        if ((item.contextPayload as any)?.actionId === action.id) {
          await db.inboxItem.update({
            where: { id: item.id },
            data: { status: 'dismissed' }
          })
        }
      }
    }
    
    return expiredActions.length
  }
}
