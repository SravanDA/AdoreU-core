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
      })),
    }))
  },
}
