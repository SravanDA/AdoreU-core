import type { Appointment } from "@prisma/client"

export interface ProcessedAppointment extends Appointment {
  overlapCount: number
  overlapIndex: number
}

/**
 * The Schedule Engine optimizes visual overlap calculations on the server,
 * removing O(N^2) mathematical operations from the browser's render thread.
 */
export const scheduleEngine = {
  /**
   * Processes a flat array of appointments and calculates horizontal stacking coordinates.
   */
  computeVisualLayout<T extends { id: string, startsAt: Date | string | null, endsAt?: Date | string | null, primaryStaffId: string }>(appointments: T[], viewMode: "day" | "week", weekStaffId?: string): (T & { overlapCount: number, overlapIndex: number })[] {
    // Sort appointments chronologically first to ensure consistent stacking order
    const sorted = [...appointments].sort((a, b) => new Date(a.startsAt as any).getTime() - new Date(b.startsAt as any).getTime())
    
    return sorted.map((appt) => {
      let overlapCount = 1
      let overlapIndex = 0

      if (viewMode === "day") {
        // Find overlapping appointments for the exact same Team Member member on the same day
        const overlaps = sorted.filter(a => {
          return a.primaryStaffId === appt.primaryStaffId && 
                 new Date(a.startsAt as any) < new Date((appt.endsAt || appt.startsAt) as any) &&
                 new Date((a.endsAt || a.startsAt) as any) > new Date(appt.startsAt as any)
        })
        overlapCount = Math.max(1, overlaps.length)
        overlapIndex = overlaps.findIndex(a => a.id === appt.id)
        
        // UX Excellence V3 Rule: Limit visual shrinking
        if (overlapCount > 3) {
          overlapCount = 3
          overlapIndex = Math.min(2, overlapIndex)
        }
      } else if (viewMode === "week") {
        const apptDateStr = new Date(appt.startsAt as any).toISOString().split('T')[0]
        
        if (weekStaffId === "all") {
          // If viewing "all Team Member" in week view, overlapping logic applies across the entire day
          const overlaps = sorted.filter(a => {
            const aDateStr = new Date(a.startsAt as any).toISOString().split('T')[0]
            return aDateStr === apptDateStr && 
                   new Date(a.startsAt as any) < new Date((appt.endsAt || appt.startsAt) as any) &&
                   new Date((a.endsAt || a.startsAt) as any) > new Date(appt.startsAt as any)
          })
          overlapCount = Math.max(1, overlaps.length)
          overlapIndex = overlaps.findIndex(a => a.id === appt.id)
        }
      }

      return {
        ...appt,
        overlapCount,
        overlapIndex
      }
    })
  }
}
