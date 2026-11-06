import { eventBus } from "@/lib/events"
import { db } from "@/lib/db"

export function registerAppointmentListeners() {
  eventBus.on("appointment.completed", async (payload: any) => {
    // Barebones OS mode: AI projections and signals omitted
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
