// AdoreU — Today Domain: Team Read Repository
// Owner: today domain
// Rule: Reads from TeamMember and TillShift/WorkingHour to determine staff availability.

import { db } from "@/lib/db"

export type StaffAvailabilityRow = {
  staffId: string
  fullName: string
  status: "ready" | "absent" | "break" | "off_duty"
  backAt: Date | null
}

export const todayTeamRepository = {
  /**
   * Returns current availability status for all team members scheduled today.
   * "in_service" status is computed by the floor service by cross-referencing appointments.
   * This repository only provides base status ("ready", "absent", etc).
   *
   * Indexes used:
   *   TeamMember(workspaceId, status)
   *   WorkingHour(workspaceId, staffId) -- via relation
   */
  async getTodayStaffAvailability(
    workspaceId: string,
    dayOfWeek: number // 0-6
  ): Promise<StaffAvailabilityRow[]> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const staff = await db.teamMember.findMany({
      where: {
        workspaceId,
        status: "active",
        deletedAt: null,
      },
      select: {
        id: true,
        fullName: true,
        staffSchedules: {
          where: {
            date: today
          },
          take: 1
        }
      },
      take: 50,
    })

    return staff.map(s => {
      const schedule = s.staffSchedules[0]
      const isOff = schedule?.isOff ?? false // Default to ready if no explicit schedule for MVP

      return {
        staffId: s.id,
        fullName: s.fullName,
        status: isOff ? "off_duty" : "ready",
        backAt: null,
      }
    })
  }
}
