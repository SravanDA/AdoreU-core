// AdoreU — Today Domain: Floor Service
// Owner: today domain
// Rule: Pre-formats all time strings server-side in workspace timezone. Never sends raw ISOs.

import type { TodayAppointmentRow } from "../repositories/today-appointment.repository"
import type { StaffAvailabilityRow } from "../repositories/today-team.repository"
import type { FloorData, FloorAppointment, FloorWaiting, FloorStaffStatus, CustomerFlag } from "../types/owner-today.types"
import { formatInTimeZone } from "date-fns-tz"
import { differenceInMinutes } from "date-fns"

export const todayFloorService = {
  /**
   * Computes the Floor zone data (Zone 4).
   * Calculates elapsed times, waiting times, and merges staff availability with active service state.
   */
  async compute(
    appointments: TodayAppointmentRow[],
    staffAvailability: StaffAvailabilityRow[],
    timezone: string
  ): Promise<FloorData> {
    const now = new Date()
    
    const inService: FloorAppointment[] = []
    const waiting: FloorWaiting[] = []
    const nextUp: FloorAppointment[] = []
    
    // Track who is actively in service to override base staff availability
    const staffInServiceIds = new Set<string>()

    for (const appt of appointments) {
      if (appt.status === "cancelled" || appt.status === "completed" || appt.status === "checked_out") {
        continue
      }

      const flags: CustomerFlag[] = []
      if (appt.customer?.isVip) flags.push("vip")
      if (appt.customer?.totalVisits === 0) flags.push("first_timer")
      // V1: simplified birthday check
      
      const timeStr = formatInTimeZone(appt.startsAt, timezone, "h:mm a")

      if (appt.status === "in_service") {
        staffInServiceIds.add(appt.primaryStaff.id)
        
        let elapsed = 0
        if (appt.serviceStartedAt) {
          elapsed = differenceInMinutes(now, appt.serviceStartedAt)
        } else if (appt.checkedInAt) {
          elapsed = differenceInMinutes(now, appt.checkedInAt)
        } else {
          elapsed = Math.max(0, differenceInMinutes(now, appt.startsAt))
        }

        let statusNarrative = `In service · ${elapsed} min`
        const total = appt.estimatedDurationMinutes || 0
        if (total > 0 && appt.serviceStartedAt) {
          const endsAt = new Date(appt.serviceStartedAt.getTime() + total * 60000)
          if (now > endsAt) {
            statusNarrative = `Running ${differenceInMinutes(now, endsAt)} min over`
          } else {
            statusNarrative = `Finishes in ~${differenceInMinutes(endsAt, now)} min`
          }
        }

        inService.push({
          id: appt.id,
          time: timeStr,
          customerName: appt.customer?.fullName ?? "Quick sale",
          customerInitials: getInitials(appt.customer?.fullName),
          flags,
          serviceName: appt.services[0]?.name ?? "Service",
          staffName: appt.primaryStaff.fullName,
          elapsedMinutes: elapsed,
          totalMinutes: appt.estimatedDurationMinutes,
          statusNarrative,
        })
      } 
      else if (appt.status === "checked_in") {
        let waitTime = 0
        if (appt.checkedInAt) {
          waitTime = differenceInMinutes(now, appt.checkedInAt)
        }

        waiting.push({
          id: appt.id,
          customerName: appt.customer?.fullName ?? "Quick sale",
          flags,
          waitingMinutes: waitTime,
          assignedStaff: appt.primaryStaff.fullName,
        })
      } 
      else if (appt.startsAt > now && nextUp.length < 4) {
        nextUp.push({
          id: appt.id,
          time: timeStr,
          customerName: appt.customer?.fullName ?? "Quick sale",
          customerInitials: getInitials(appt.customer?.fullName),
          flags,
          serviceName: appt.services[0]?.name ?? "Service",
          staffName: appt.primaryStaff.fullName,
        })
      }
    }

    // Merge staff status
    const staff: FloorStaffStatus[] = staffAvailability.map(s => {
      // If they are in the base availability as "ready" but are currently serving, override
      if (s.status === "ready" && staffInServiceIds.has(s.staffId)) {
        return {
          name: s.fullName,
          status: "in_service" as const,
        }
      }
      return {
        name: s.fullName,
        status: s.status,
        backAt: s.backAt ? formatInTimeZone(s.backAt, timezone, "h:mm a") : undefined,
      }
    })

    return {
      inService,
      waiting,
      nextUp,
      staff,
    }
  }
}

function getInitials(name?: string): string {
  if (!name) return "??"
  const parts = name.split(" ")
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
