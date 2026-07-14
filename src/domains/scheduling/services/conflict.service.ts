import { appointmentRepository } from "../repositories/appointment.repository"
import { AppointmentDetail } from "../types/appointment.types"
import { format } from "date-fns"

export interface ConflictItem {
  type: "late" | "double_booking" | "resource"
  impact: string
  suggestedAction: string
  ref: any
}

export const conflictService = {
  async getDailyConflicts(workspaceId: string, date: Date): Promise<ConflictItem[]> {
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)
    
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    // Get all appointments for the day
    const appointments = await appointmentRepository.list(workspaceId, {
      from: startOfDay,
      to: endOfDay
    })

    const conflicts: ConflictItem[] = []
    const now = new Date()
    
    // Check 1: Late Arrivals (>15 mins past start time, still booked/confirmed)
    const lateAppointments = appointments.filter(a => 
      (a.status === "booked" || a.status === "confirmed") && 
      (new Date(a.startsAt).getTime() + 15 * 60000) < now.getTime()
    )

    for (const a of lateAppointments) {
      conflicts.push({
        type: "late",
        impact: `${a.customer?.fullName || "A client"} is more than 15 minutes late for their ${format(new Date(a.startsAt), "h:mm a")} appointment.`,
        suggestedAction: "Resolve",
        ref: a
      })
    }

    // Check 2: Double Bookings (Staff overlapping)
    const activeAppointments = appointments.filter(a => 
      !["cancelled", "no_show"].includes(a.status) && a.type !== "blocked"
    )

    for (let i = 0; i < activeAppointments.length; i++) {
      for (let j = i + 1; j < activeAppointments.length; j++) {
        const a1 = activeAppointments[i]
        const a2 = activeAppointments[j]

        // Check if same primary staff
        if (a1.primaryStaffId === a2.primaryStaffId) {
          const a1Start = new Date(a1.startsAt).getTime()
          const a1End = new Date(a1.endsAt).getTime()
          const a2Start = new Date(a2.startsAt).getTime()
          const a2End = new Date(a2.endsAt).getTime()

          // Overlap condition
          if (a1Start < a2End && a1End > a2Start) {
            // Deduplicate (only push once per overlapping pair, but we iterate combinationally anyway)
            conflicts.push({
              type: "double_booking",
              impact: `Double booking detected for staff at ${format(new Date(a1Start), "h:mm a")}.`,
              suggestedAction: "Reschedule",
              ref: a1 // Reference the first one for the resolve action
            })
          }
        }
      }
    }

    // Deduplicate conflicts by ref.id to avoid multiple double-booking alerts for the same appointment cluster
    const uniqueConflicts = Array.from(new Map(conflicts.map(c => [c.ref.id, c])).values())

    return uniqueConflicts
  }
}
