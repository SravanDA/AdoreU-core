import { eventBus, publishEvent, EventTypes } from "@/lib/events"
import { db } from "@/lib/db"
import { ProjectionEngineService } from "@/domains/intelligence/projections/projection-engine.service"
import { SignalEngineService } from "@/domains/intelligence/engines/signal-engine.service"

export function registerAppointmentListeners() {
  eventBus.on("appointment.booked", async (payload: any) => {
    if (payload.customerId) {
      try {
        const { communicationEngine } = await import("@/domains/communication/services/communication.service")
        
        // Fetch appointment details to get the time
        const appt = await db.appointment.findUnique({ where: { id: payload.entityId || payload.appointmentId }})
        if (!appt) return

        const formattedTime = new Date(appt.startsAt).toLocaleString('en-US', { 
          weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' 
        })

        await communicationEngine.dispatch({
          workspaceId: payload.workspaceId,
          customerId: payload.customerId,
          channel: "whatsapp",
          templateName: "appointment_confirmation",
          variables: { time: formattedTime }
        })
      } catch (err) {
        console.error("[BookingConfirmation Error]", err)
      }
    }
  })

  eventBus.on("appointment.completed", async (payload: any) => {
    const customerId = payload.payload?.customerId;
    if (customerId) {
      // Invalidate and recalculate customer projection asynchronously
      ProjectionEngineService.recalculateCustomer(payload.workspaceId, customerId).catch(console.error)
      
      // Evaluate AI signals for the customer
      SignalEngineService.evaluateCustomer(payload.workspaceId, customerId).catch(console.error)
      
      // Check for rebooking opportunity
      import("@/domains/scheduling/services/auto-rebook.service").then(({ AutoRebookService }) => {
        AutoRebookService.evaluateRebookOpportunity(payload.workspaceId, payload.entityId || payload.appointmentId).catch(console.error)
      })
    }
  })

  eventBus.on("appointment.checked_in", async (payload: any) => {
    try {
      const appt = await db.appointment.findUnique({
        where: { id: payload.entityId || payload.appointmentId },
        include: { customer: true }
      })
      if (!appt || !appt.customer) return

      // Notify the primary staff member via in-app Notification
      if (appt.primaryStaffId) {
        const staff = await db.teamMember.findUnique({ where: { id: appt.primaryStaffId } })
        if (staff?.userId) {
          await db.notification.create({
            data: {
              workspaceId: payload.workspaceId,
              userId: staff.userId,
              type: "arrival",
              title: "Guest Arrived",
              body: `${appt.customer.fullName} has arrived for their appointment.`,
              actionUrl: `/customers/${appt.customer.id}`
            }
          })
        }
      }
    } catch (err) {
      console.error("[Guest Arrival Notification Error]", err)
    }
  })


}
