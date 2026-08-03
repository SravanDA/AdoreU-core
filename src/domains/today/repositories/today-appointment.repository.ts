// AdoreU — Today Domain: Appointment Read Repository
// Owner: today domain (read-only cross-domain access)
// Rule: This repository ONLY reads scheduling domain data for Today's purposes.
//       It never writes. All writes stay in the scheduling domain's own repository.
//       Today domain does not own the Appointment table — it queries it as a consumer.

import { db } from "@/lib/db"
import { formatInTimeZone } from "date-fns-tz"
import { startOfDay, endOfDay } from "date-fns"

// ─── Internal Helpers ─────────────────────────────────────────────────────────

function getTodayRange(timezone: string) {
  const now = new Date()
  // Use timezone-aware start/end
  const todayStr = formatInTimeZone(now, timezone, "yyyy-MM-dd")
  const start = new Date(`${todayStr}T00:00:00`)
  const end = new Date(`${todayStr}T23:59:59.999`)
  return { start, end, now }
}

// ─── Types Returned ───────────────────────────────────────────────────────────

export type TodayAppointmentRow = {
  id: string
  status: string
  startsAt: Date
  endsAt: Date
  estimatedDurationMinutes: number
  actualDurationMinutes: number | null
  checkedInAt: Date | null
  serviceStartedAt: Date | null
  completedAt: Date | null
  notes: string | null
  customerId: string | null
  customer: {
    id: string
    fullName: string
    phone: string
    isVip: boolean
    dateOfBirth: Date | null
    lastVisitDate: Date | null
    totalVisits: number
    beveragePreference: string | null
    preferences: unknown
  } | null
  primaryStaff: {
    id: string
    fullName: string
  }
  services: {
    id: string
    name: string
    durationMinutes: number
    price: number | null
  }[]
  workspaceId: string
}

// ─── Repository ───────────────────────────────────────────────────────────────

export const todayAppointmentRepository = {
  /**
   * Fetches all of today's appointments with customer and service data.
   * This is the PRIMARY shared query consumed by pulse, mission, moments, and floor services.
   * All filtering and sorting is done in-memory from this result to avoid N+1 queries.
   *
   * Indexes used:
   *   Appointment(workspaceId, startsAt, status)
   */
  async getTodayWithCustomers(
    workspaceId: string,
    timezone: string,
    branchId?: string
  ): Promise<TodayAppointmentRow[]> {
    const { start, end } = getTodayRange(timezone)

    const rows = await db.appointment.findMany({
      where: {
        workspaceId,
        deletedAt: null,
        startsAt: { gte: start, lte: end },
        // Exclude cancelled appointments from the operational view
        // (they still inform floor 'gap' calculation, so we include all statuses and filter in-service)
        ...(branchId
          ? {
              // Multi-branch: filter by location when supported
              // v1: branchId not yet mapped to appointment, query all
            }
          : {}),
      },
      select: {
        id: true,
        status: true,
        startsAt: true,
        endsAt: true,
        estimatedDurationMinutes: true,
        actualDurationMinutes: true,
        checkedInAt: true,
        serviceStartedAt: true,
        completedAt: true,
        notes: true,
        workspaceId: true,
        customerId: true,
        customer: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            isVip: true,
            dateOfBirth: true,
            lastVisitDate: true,
            totalVisits: true,
            beveragePreference: true,
            preferences: true,
          },
        },
        primaryStaff: {
          select: {
            id: true,
            fullName: true,
          },
        },
        appointmentServices: {
          select: {
            service: {
              select: {
                id: true,
                name: true,
              },
            },
            durationMinutes: true,
            price: true,
          },
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { startsAt: "asc" },
    })

    // Normalize the nested service structure
    return rows.map((row) => ({
      ...row,
      services: row.appointmentServices.map((as) => ({
        id: as.service.id,
        name: as.service.name,
        durationMinutes: as.durationMinutes,
        price: as.price ? Number(as.price) : null,
      })),
    }))
  },

  async getEngagementHeatmap(workspaceId: string, timezone: string) {
    const today = new Date()
    const startDate = new Date(today)
    startDate.setDate(today.getDate() - 14)

    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        deletedAt: null,
        status: { notIn: ["cancelled", "no_show"] },
        startsAt: { gte: startDate }
      },
      select: {
        startsAt: true,
        primaryStaff: { select: { id: true, fullName: true } }
      }
    })

    // Group by staff and date
    const staffMap = new Map<string, { staffId: string, staffName: string, days: Record<string, number> }>()

    appointments.forEach(appt => {
      if (!appt.primaryStaff) return
      
      const staffId = appt.primaryStaff.id
      const staffName = appt.primaryStaff.fullName
      // Convert to local date string YYYY-MM-DD
      const dateStr = appt.startsAt.toISOString().split('T')[0]

      if (!staffMap.has(staffId)) {
        staffMap.set(staffId, { staffId, staffName, days: {} })
      }

      const record = staffMap.get(staffId)!
      record.days[dateStr] = (record.days[dateStr] || 0) + 1
    })

    return Array.from(staffMap.values()).map(record => {
      const daysArray = Object.entries(record.days).map(([date, count]) => ({ date, count }))
      return { ...record, days: daysArray }
    })
  }
}
