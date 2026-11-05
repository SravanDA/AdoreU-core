import { appointmentRepository } from "../repositories/appointment.repository"
import { AppointmentDetail } from "../types/appointment.types"
import { format, startOfDay } from "date-fns"
import { waitlistService } from "./waitlist.service"

export interface ConflictItem {
  type: "late" | "double_booking" | "resource" | "gap_fill"
  impact: string
  suggestedAction: string
  ref: any
}

export const conflictService = {
  async getDailyConflicts(workspaceId: string, date: Date): Promise<ConflictItem[]> {
    const startOfTargetDay = new Date(date)
    startOfTargetDay.setHours(0, 0, 0, 0)
    
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    // Get all appointments for the day
    const appointments = await appointmentRepository.list(workspaceId, {
      from: startOfTargetDay,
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
        if (a1.primaryStaffId && a2.primaryStaffId && a1.primaryStaffId === a2.primaryStaffId) {
          const a1Start = new Date(a1.startsAt).getTime()
          const a1End = new Date(a1.endsAt).getTime()
          const a2Start = new Date(a2.startsAt).getTime()
          const a2End = new Date(a2.endsAt).getTime()

          // Overlap condition
          if (a1Start < a2End && a1End > a2Start) {
            conflicts.push({
              type: "double_booking",
              impact: `Double booking detected for ${a1.primaryStaff?.fullName || "staff"} at ${format(new Date(a1Start), "h:mm a")}.`,
              suggestedAction: "Reschedule",
              ref: a1
            })
          }
        }

        // Check if same resource / room / chair
        const r1 = (a1 as any).resourceId || (a1 as any).roomId
        const r2 = (a2 as any).resourceId || (a2 as any).roomId
        if (r1 && r2 && r1 === r2) {
          const a1Start = new Date(a1.startsAt).getTime()
          const a1End = new Date(a1.endsAt).getTime()
          const a2Start = new Date(a2.startsAt).getTime()
          const a2End = new Date(a2.endsAt).getTime()

          if (a1Start < a2End && a1End > a2Start) {
            conflicts.push({
              type: "resource",
              impact: `Station/Room conflict: multiple bookings assigned to the same resource at ${format(new Date(a1Start), "h:mm a")}.`,
              suggestedAction: "Reassign Room",
              ref: a1
            })
          }
        }
      }
    }

    // Check 3: Gap Fill Opportunities (Cancelled appointments matching Waitlist)
    const cancelledAppointments = appointments.filter(a => a.status === "cancelled")
    for (const a of cancelledAppointments) {
      const duration = a.estimatedDurationMinutes || 30
      
      const matches = await waitlistService.findMatches(workspaceId, {
        date: startOfDay(new Date(a.startsAt)),
        staffId: a.primaryStaffId,
        serviceId: a.appointmentServices?.[0]?.serviceId,
        timeStr: format(new Date(a.startsAt), "HH:mm")
      })

      if (matches && matches.length > 0) {
        // Find the best match (or just use the first one)
        const match = matches[0]
        conflicts.push({
          type: "gap_fill",
          impact: `Gap Fill Opportunity: ${duration}m opening with ${a.primaryStaff?.fullName} matches waitlist request from ${match.customer?.fullName}.`,
          suggestedAction: "Fulfill",
          ref: { appointment: a, waitlistEntry: match }
        })
      }
    }

    // Deduplicate conflicts by ref.id to avoid multiple double-booking alerts for the same appointment cluster
    // For gap_fill, ref is an object with appointment and waitlistEntry, so we use appointment.id
    const uniqueConflicts = Array.from(new Map(conflicts.map(c => [
      c.type === "gap_fill" ? c.ref.appointment.id : c.ref.id, 
      c
    ])).values())

    return uniqueConflicts
  }
}
