// AdoreU — Today Domain: Pulse Service
// Owner: today domain
// Rule: Operational health is computed here from live appointments.
//       Do NOT read from HealthSnapshot (which is BI trend data).

import type { TodayAppointmentRow } from "../repositories/today-appointment.repository"
import type { TodayInvoiceSummary } from "../repositories/today-invoice.repository"
import type { TodayWorkspaceConfig } from "../repositories/today-workspace.repository"
import type { PulseData, OperationalStatus } from "../types/owner-today.types"
import { formatInTimeZone } from "date-fns-tz"
import { differenceInMinutes } from "date-fns"

export const todayPulseService = {
  /**
   * Computes the Pulse zone data (Zone 1).
   * Fault-isolated: thrown errors are caught by orchestrator's Promise.allSettled.
   */
  async compute(
    appointments: TodayAppointmentRow[],
    invoices: TodayInvoiceSummary,
    config: TodayWorkspaceConfig,
    lastWeek?: { revenue: number; appointments: number }
  ): Promise<PulseData> {
    const { status, statusReason } = computeOperationalHealth(appointments)

    const scheduleTotal = appointments.length
    const scheduleServed = appointments.filter(
      (a) => a.status === "completed" || a.status === "checked_out"
    ).length

    // Capacity math (pure math, not a BI forecast)
    const openSlots = Math.max(0, scheduleTotal - scheduleServed)
    const capacityRemaining = openSlots * config.averageTicketValue

    const nextGap = findNextGap(appointments, config.timezone)
    const now = new Date()

    const hourlyPerformanceMap = new Map<number, { bookings: number, revenue: number }>()
    for (let i = 8; i <= 20; i++) {
      hourlyPerformanceMap.set(i, { bookings: 0, revenue: 0 })
    }

    appointments.forEach(a => {
      const hour = a.startsAt.getHours()
      if (hourlyPerformanceMap.has(hour)) {
        const current = hourlyPerformanceMap.get(hour)!
        current.bookings += 1
        const apptRev = a.services?.reduce((sum, s) => sum + Number(s.price || 0), 0) || 0
        current.revenue += apptRev
      }
    })

    const hourlyPerformance = Array.from(hourlyPerformanceMap.entries()).map(([hour, stats]) => {
      const period = hour >= 12 ? 'pm' : 'am'
      const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour)
      return {
        time: `${displayHour}${period}`,
        bookings: stats.bookings,
        revenue: stats.revenue
      }
    })

    const upcoming = appointments
      .filter(a => a.startsAt > now && a.status !== "cancelled" && a.status !== "checked_out")
      .slice(0, 5)
      .map(a => ({
        id: a.id,
        time: formatInTimeZone(a.startsAt, config.timezone, "h:mm a"),
        service: a.services?.map(s => s.name).join(" + ") || "Service",
        detail: `${a.customer?.fullName || "Walk-In"}, ${a.estimatedDurationMinutes}min with ${a.primaryStaff.fullName}`
      }))

    return {
      status,
      statusReason,
      revenueEarned: invoices.earnedRevenue,
      capacityRemaining,
      scheduleServed,
      scheduleTotal,
      nextGap,
      upcoming,
      trends: lastWeek ? {
        revenueChange: lastWeek.revenue > 0 ? ((invoices.earnedRevenue - lastWeek.revenue) / lastWeek.revenue) * 100 : 0,
        appointmentsChange: lastWeek.appointments > 0 ? ((scheduleTotal - lastWeek.appointments) / lastWeek.appointments) * 100 : 0,
      } : undefined,
      hourlyPerformance
    }
  },
}

// ─── Internal Computation ─────────────────────────────────────────────────────

function computeOperationalHealth(
  appointments: TodayAppointmentRow[]
): { status: OperationalStatus; statusReason?: string } {
  // AT RISK: Operational blocker (In v1, we mock staff absence. In v2, read from TeamRepo)
  // Check for severe late running (cascade failure risk)
  const severeLate = appointments.find(
    (a) => a.status === "in_service" && a.actualDurationMinutes && a.actualDurationMinutes > a.estimatedDurationMinutes + 30
  )
  if (severeLate) {
    return {
      status: "at_risk",
      statusReason: `${severeLate.primaryStaff.fullName} is running >30m late`,
    }
  }

  // ATTENTION: Friction detected
  const moderateLate = appointments.find(
    (a) => a.status === "in_service" && a.actualDurationMinutes && a.actualDurationMinutes > a.estimatedDurationMinutes + 15
  )
  if (moderateLate) {
    return {
      status: "attention",
      statusReason: `${moderateLate.primaryStaff.fullName} is running 15m behind schedule`,
    }
  }

  const longWait = appointments.find((a) => {
    if (a.status !== "checked_in" || !a.checkedInAt) return false
    const waitingMins = differenceInMinutes(new Date(), a.checkedInAt)
    return waitingMins > 15
  })
  if (longWait) {
    return {
      status: "attention",
      statusReason: `${longWait.customer?.fullName ?? "A customer"} has been waiting >15m`,
    }
  }

  return { status: "healthy" }
}

function findNextGap(
  appointments: TodayAppointmentRow[],
  timezone: string
): { time: string; durationMinutes: number } | undefined {
  const now = new Date()
  
  // Find the next appointment that starts after now
  const upcoming = appointments.find((a) => a.startsAt > now && a.status !== "cancelled")
  if (!upcoming) return undefined // No more appointments today

  // Is there a gap before it?
  // In v1, we just return the next appointment start time as a proxy for "next opportunity"
  // A true schedule gap finder requires iterating the full calendar tree.
  
  return {
    time: formatInTimeZone(upcoming.startsAt, timezone, "h:mm a"),
    durationMinutes: upcoming.estimatedDurationMinutes, // Approximate the gap size
  }
}
