import { eventBus, EventTypes } from "@/lib/events"
import { automationOrchestrator } from "@/domains/automation/services/automation-orchestrator.service"

export function registerAutomationListeners() {
  // Appointment Automations
  eventBus.on(EventTypes.APPOINTMENT_BOOKED, async (payload: any) => {
    await automationOrchestrator.handleAppointmentBooked(payload)
  })

  eventBus.on(EventTypes.APPOINTMENT_COMPLETED, async (payload: any) => {
    await automationOrchestrator.handleAppointmentCompleted(payload)
  })

  eventBus.on(EventTypes.APPOINTMENT_TIME_CHANGED, async (payload: any) => {
    await automationOrchestrator.handleAppointmentTimeChanged(payload)
  })

  eventBus.on(EventTypes.APPOINTMENT_CANCELLED, async (payload: any) => {
    await automationOrchestrator.handleAppointmentCancelled(payload)
  })

  // Inventory Automations
  eventBus.on(EventTypes.STOCK_ADJUSTED, async (payload: any) => {
    await automationOrchestrator.handleStockAdjusted(payload)
  })

  eventBus.on(EventTypes.STOCK_LOW_ALERT, async (payload: any) => {
    await automationOrchestrator.handleLowStockAlert(payload)
  })
  
  // Guest Automations
  eventBus.on(EventTypes.CUSTOMER_HEALTH_CHANGED, async (event: any) => {
    // ponytail: BaseDomainEvent wraps domain data inside event.payload, so newHealth lives at event.payload.newHealth
    const newHealth = event.payload?.newHealth
    const previousHealth = event.payload?.previousHealth
    if (newHealth === "at_risk" && previousHealth !== "at_risk") {
      await automationOrchestrator.handleGuestAtRisk({ ...event, customerId: event.entityId })
    }
  })
}
