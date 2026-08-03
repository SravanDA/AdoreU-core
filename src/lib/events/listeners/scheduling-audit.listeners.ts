import { eventBus, EventTypes, type BaseDomainEvent } from "@/lib/events"
import { AuditLogger } from "@/lib/audit-logger"

export function registerSchedulingAuditListeners() {
  const logAppointmentEvent = async (event: BaseDomainEvent, actionName: string, detailFormatter?: (payload: any) => any) => {
    try {
      const details = detailFormatter ? detailFormatter(event.payload) : undefined
      await AuditLogger.logMutation(
        event.workspaceId,
        event.performedBy || "system",
        "appointment",
        event.entityId,
        "UPDATE", // Generic action type for the DB enum if restricted, but we can pass the specific action in 'details' or just use standard UPDATE
        {
          fieldName: actionName,
          newValue: details ? JSON.stringify(details) : JSON.stringify(event.payload)
        }
      )
    } catch (e) {
      console.error(`[AuditLog] Failed to log ${actionName}:`, e)
    }
  }

  // Lifecycle Events
  eventBus.on(EventTypes.APPOINTMENT_BOOKED, (e: BaseDomainEvent) => logAppointmentEvent(e, "Appointment Booked"))
  eventBus.on(EventTypes.APPOINTMENT_CONFIRMED, (e: BaseDomainEvent) => logAppointmentEvent(e, "Appointment Confirmed"))
  eventBus.on(EventTypes.APPOINTMENT_CHECKED_IN, (e: BaseDomainEvent) => logAppointmentEvent(e, "Customer Checked In"))
  eventBus.on(EventTypes.APPOINTMENT_IN_SERVICE, (e: BaseDomainEvent) => logAppointmentEvent(e, "Service Started"))
  eventBus.on(EventTypes.APPOINTMENT_COMPLETED, (e: BaseDomainEvent) => logAppointmentEvent(e, "Appointment Completed"))
  eventBus.on(EventTypes.APPOINTMENT_CANCELLED, (e: BaseDomainEvent) => logAppointmentEvent(e, "Appointment Cancelled"))
  eventBus.on(EventTypes.APPOINTMENT_NO_SHOW, (e: BaseDomainEvent) => logAppointmentEvent(e, "Marked as No-Show"))
  
  // Modification Events
  eventBus.on(EventTypes.APPOINTMENT_RESCHEDULED, (e: BaseDomainEvent) => logAppointmentEvent(e, "Appointment Rescheduled"))
  eventBus.on(EventTypes.APPOINTMENT_UPDATED, (e: BaseDomainEvent) => logAppointmentEvent(e, "Appointment Updated"))
  eventBus.on(EventTypes.APPOINTMENT_TIME_CHANGED, (e: BaseDomainEvent) => logAppointmentEvent(e, "Time Changed"))
  eventBus.on(EventTypes.APPOINTMENT_STAFF_CHANGED, (e: BaseDomainEvent) => logAppointmentEvent(e, "Staff Changed"))
  eventBus.on(EventTypes.APPOINTMENT_SERVICES_CHANGED, (e: BaseDomainEvent) => logAppointmentEvent(e, "Services Changed"))
}
