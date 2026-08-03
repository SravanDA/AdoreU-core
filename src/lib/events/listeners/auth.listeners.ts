import { eventBus, EventTypes } from "@/lib/events"
import { db } from "@/lib/db"

export function registerAuthListeners() {
  // When a security lockout is triggered (3 failed PIN attempts), notify the workspace owner
  eventBus.on(EventTypes.SECURITY_LOCKOUT_TRIGGERED, async (event: any) => {
    try {
      const owners = await db.teamMember.findMany({
        where: { workspaceId: event.workspaceId, roleLegacy: "owner" }
      })

      for (const owner of owners) {
        if (owner.userId) {
          await db.notification.create({
            data: {
              workspaceId: event.workspaceId,
              userId: owner.userId,
              type: "alert",
              title: "Security Lockout",
              body: `A staff member has been locked out after multiple failed PIN attempts. This may indicate unauthorized access.`,
              actionUrl: `/settings/team`
            }
          })
        }
      }
    } catch (err) {
      console.error("[Auth Listener] Failed to notify lockout:", err)
    }
  })
}
