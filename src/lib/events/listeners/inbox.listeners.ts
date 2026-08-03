import { eventBus, EventTypes } from "@/lib/events"
import { db } from "@/lib/db"

export function registerInboxListeners() {
  // When an inbox item is created, notify the users in the assigned queue
  eventBus.on(EventTypes.INBOX_ITEM_CREATED, async (event: any) => {
    try {
      const queue = event.payload?.queue || "management"

      // Find staff who should receive the notification based on queue
      // For now, "management" queue goes to owners
      const staff = await db.teamMember.findMany({
        where: { workspaceId: event.workspaceId, roleLegacy: "owner" }
      })

      for (const member of staff) {
        if (member.userId) {
          await db.notification.create({
            data: {
              workspaceId: event.workspaceId,
              userId: member.userId,
              type: "info",
              title: event.payload?.title || "New Inbox Item",
              body: event.payload?.description || "A new item requires your attention.",
              actionUrl: `/intelligence`
            }
          })
        }
      }
    } catch (err) {
      console.error("[Inbox Listener] Failed to notify on inbox item:", err)
    }
  })
}
