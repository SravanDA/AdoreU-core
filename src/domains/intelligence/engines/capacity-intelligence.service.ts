import { formatCurrencyServer } from "@/lib/currency.server"
import { db } from "@/lib/db"
import { addDays, differenceInMinutes, startOfWeek, endOfWeek } from "date-fns"
import type { CapacityIntelligence } from "../types/business.types"

// Converts "HH:MM" string to minutes since midnight
function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number)
  return h * 60 + (m || 0)
}

export const capacityIntelligenceService = {
  
  async getCapacityIntelligence(workspaceId: string): Promise<CapacityIntelligence> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const weekStart = startOfWeek(today, { weekStartsOn: 1 })
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 })

    // 1. Get all active professionals with their IDs
    const staff = await db.teamMember.findMany({
      where: { workspaceId, status: "active", roleLegacy: { in: ["professional", "owner"] } },
      select: { id: true, fullName: true },
    })

    if (staff.length === 0) {
      return {
        availableHoursThisWeek: 0,
        bookedHoursThisWeek: 0,
        utilizationPercent: 0,
        emptyCapacityValue: 0,
        peakDays: [],
        deadDays: [],
        overloadedStaff: [],
        underutilizedStaff: [],
        futureCapacityForecast: "stable",
      }
    }

    // 2. Get workspace working hours (Mon=1 … Sun=0)
    const workingHours = await db.workingHour.findMany({
      where: { workspaceId },
    })

    // Build a map: dayOfWeek → available minutes
    const dayAvailableMinutes = new Map<number, number>()
    for (const wh of workingHours) {
      if (wh.isClosed) {
        dayAvailableMinutes.set(wh.dayOfWeek, 0)
      } else {
        const open = timeToMinutes(wh.opensAt)
        const close = timeToMinutes(wh.closesAt)
        dayAvailableMinutes.set(wh.dayOfWeek, Math.max(0, close - open))
      }
    }

    // 3. Check for holidays in this week
    const holidays = await db.holiday.findMany({
      where: {
        workspaceId,
        date: { gte: weekStart, lte: weekEnd },
      },
    })
    const holidayDates = new Set(holidays.map(h => h.date.toISOString().split("T")[0]))

    // 4. Calculate total available hours this week across all staff
    let totalAvailableMinutes = 0
    for (let i = 0; i < 7; i++) {
      const day = addDays(weekStart, i)
      const dateKey = day.toISOString().split("T")[0]
      if (holidayDates.has(dateKey)) continue

      const dow = day.getDay() // 0=Sun, 1=Mon...
      const minsForDay = dayAvailableMinutes.get(dow) ?? 0
      totalAvailableMinutes += minsForDay * staff.length
    }
    const availableHoursThisWeek = Math.round(totalAvailableMinutes / 60)

    // 5. Get appointments this week
    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: weekStart, lte: weekEnd },
        status: { notIn: ["cancelled", "no_show"] },
      },
      select: {
        startsAt: true,
        endsAt: true,
        primaryStaffId: true,
        estimatedDurationMinutes: true,
      },
    })

    let totalBookedMinutes = 0
    const dailyBookedMinutes = new Map<string, number>()
    const staffBookedMinutes = new Map<string, number>()

    for (const appt of appointments) {
      // Use endsAt-startsAt when available; fall back to estimatedDurationMinutes
      let duration = 0
      if (appt.startsAt && appt.endsAt) {
        duration = differenceInMinutes(appt.endsAt, appt.startsAt)
      } else if (appt.estimatedDurationMinutes) {
        duration = appt.estimatedDurationMinutes
      }
      if (duration <= 0) continue

      totalBookedMinutes += duration

      const dayKey = appt.startsAt.toISOString().split("T")[0]
      dailyBookedMinutes.set(dayKey, (dailyBookedMinutes.get(dayKey) || 0) + duration)

      if (appt.primaryStaffId) {
        staffBookedMinutes.set(
          appt.primaryStaffId,
          (staffBookedMinutes.get(appt.primaryStaffId) || 0) + duration
        )
      }
    }

    const bookedHoursThisWeek = Math.round(totalBookedMinutes / 60)
    const utilizationPercent = totalAvailableMinutes > 0
      ? Math.round((totalBookedMinutes / totalAvailableMinutes) * 100)
      : 0

    // 6. Compute empty capacity value from real revenue data
    // Use avg hourly revenue = weekRevenue / bookedHoursThisWeek (falling back to ₹2500)
    const weekRevAgg = await db.invoice.aggregate({
      where: {
        workspaceId,
        status: "paid",
        finalizedAt: { gte: weekStart, lte: weekEnd },
      },
      _sum: { amountPaid: true },
    })
    const weekRevenue = Number(weekRevAgg._sum.amountPaid || 0)
    const avgHourlyRate = bookedHoursThisWeek > 0
      ? Math.round(weekRevenue / bookedHoursThisWeek)
      : 2500 // fallback only when no revenue data available

    const unbookedHours = Math.max(0, availableHoursThisWeek - bookedHoursThisWeek)
    const emptyCapacityValue = unbookedHours * avgHourlyRate

    // 7. Peak & Dead Days
    const daysSorted = Array.from(dailyBookedMinutes.entries()).sort((a, b) => b[1] - a[1])
    const peakDays = daysSorted.slice(0, 2).map(d => d[0])
    const deadDays = daysSorted.slice(-2).map(d => d[0])

    // 8. Overloaded & Underutilized Staff
    // Per-staff available minutes this week (based on working hours)
    const overloadedStaff: string[] = []
    const underutilizedStaff: string[] = []

    for (const member of staff) {
      const bookedMin = staffBookedMinutes.get(member.id) || 0
      // Per-staff available = total / staff count (working hours apply equally)
      const perStaffAvailable = totalAvailableMinutes / staff.length
      const utilizationRatio = perStaffAvailable > 0 ? bookedMin / perStaffAvailable : 0

      if (utilizationRatio > 0.8) overloadedStaff.push(member.fullName)
      if (utilizationRatio < 0.375) underutilizedStaff.push(member.fullName) // < 37.5% = under 15hrs of 40hr week
    }

    return {
      availableHoursThisWeek,
      bookedHoursThisWeek,
      utilizationPercent,
      emptyCapacityValue: Math.round(emptyCapacityValue),
      peakDays,
      deadDays,
      overloadedStaff,
      underutilizedStaff,
      futureCapacityForecast: utilizationPercent > 75 ? "expanding" : utilizationPercent < 50 ? "contracting" : "stable",
    }
  },
}
