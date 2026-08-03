import { eventBus, EventTypes } from "@/lib/events"
import { ProjectionEngineService } from "@/domains/intelligence/projections/projection-engine.service"

export function registerJourneyListeners() {
  // When a journey completes, update customer lifecycle projections
  eventBus.on(EventTypes.JOURNEY_COMPLETED, async (event: any) => {
    try {
      const customerId = event.payload?.customerId || event.entityId
      if (customerId) {
        await ProjectionEngineService.recalculateCustomer(event.workspaceId, customerId)
      }
    } catch (err) {
      console.error("[Journey Listener] Failed to update lifecycle on completion:", err)
    }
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

      const { inboxService } = await import("@/domains/intelligence/services/inbox.service")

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
