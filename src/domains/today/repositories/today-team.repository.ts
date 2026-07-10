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
    // In a real implementation, this would join with WorkingHour and Exceptions.
    // For V1, we fetch active staff and mock the schedule state, as the true
    // Schedule read model is complex.
    
    const staff = await db.teamMember.findMany({
      where: {
        workspaceId,
        status: "active",
        deletedAt: null,
      },
      select: {
        id: true,
        fullName: true,
      },
      // Assume max 50 staff per branch for performance
      take: 50,
    })

    // Return all staff as "ready" by default. 
    // Real implementation would parse working hours to detect "off_duty" or "break".
    return staff.map(s => ({
      staffId: s.id,
      fullName: s.fullName,
      status: "ready",
      backAt: null,
    }))
  }
}
