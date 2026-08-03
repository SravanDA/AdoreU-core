import { eventBus, EventTypes } from "@/lib/events"
import { db } from "@/lib/db"

export function registerNotificationListeners() {
  // Listen for low feedback score
  eventBus.on(EventTypes.FEEDBACK_RECEIVED, async (payload: any) => {
    try {
      const feedback = await (db as any).visitFeedback?.findUnique({
        where: { id: payload.entityId },
        include: { customer: true, visit: { include: { primaryStaff: true } } }
      })
      if (!feedback) return

      // If feedback is bad (<= 2), alert managers immediately
      if (feedback.rating <= 2) {
        // Find owner or managers to notify
        const managers = await db.teamMember.findMany({
          where: { 
            workspaceId: payload.workspaceId,
            roleLegacy: "owner"
          }
        })
        
        for (const mgr of managers) {
          if (mgr.userId) {
            await db.notification.create({
              data: {
                workspaceId: payload.workspaceId,
                userId: mgr.userId,
                type: "alert",
                title: "Low Feedback Score",
                body: `${feedback.visit?.customer?.fullName || 'A customer'} left a rating of ${feedback.rating}/5.`,
                actionUrl: `/customers/${feedback.visit?.customerId}`
              }
            })
          }
        }
      }
    } catch (err) {
      console.error("[Notification Listener Error]", err)
    }
  })
}
