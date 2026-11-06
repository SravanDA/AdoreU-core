import { eventBus, EventTypes } from "@/lib/events"
import { inboxService } from "@/platform/notifications/services/inbox.service"

export function registerJourneyListeners() {
  // When a journey completes, update customer lifecycle
  eventBus.on(EventTypes.JOURNEY_COMPLETED, async (_event: any) => {
    // Barebones OS mode: projections disabled
  })

  // When a journey stalls, create an inbox item for management intervention
  eventBus.on(EventTypes.JOURNEY_STALLED, async (event: any) => {
    try {
      const { db } = await import("@/lib/db")

      const journey = await db.customerJourney.findUnique({
        where: { id: event.entityId },
        include: { customer: true }
      })
      if (!journey) return

      await inboxService.createItem(event.workspaceId, {
        type: "signal" as any,
        title: `Stalled Journey: ${journey.customer?.fullName || "Guest"} — ${journey.name}`,
        contextPayload: {
          customerId: journey.customerId,
          journeyId: journey.id,
          reason: event.payload?.reason || "Journey has stalled and needs attention."
        },
        queue: "management"
      }, "system")
    } catch (err) {
      console.error("[Journey Listener] Failed to create inbox item for stalled journey:", err)
    }
  })
}
