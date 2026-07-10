import { db } from "@/lib/db"

export interface OptimizationScore {
  utilizationRate: number
  gapsCount: number
  preferencesMet: boolean
}

export class SchedulingOptimizer {
  /**
   * Analyzes a day's schedule and proposes optimizations (e.g. moving an appointment 15 mins to close a gap)
   */
  static async optimizeDay(workspaceId: string, date: Date) {
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)
    
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: startOfDay, lte: endOfDay },
        status: { notIn: ['cancelled', 'no_show'] }
      },
      include: {
        appointmentServices: { include: { service: true } },
        customer: true,
      },
      orderBy: { startsAt: 'asc' }
    })

    const optimizations = []

    // Very basic MVP optimization: Look for isolated 15-minute gaps between appointments
    for (let i = 0; i < appointments.length - 1; i++) {
      const current = appointments[i]
      const next = appointments[i + 1]

      if (current.primaryStaffId === next.primaryStaffId) {
        const gapMs = next.startsAt.getTime() - current.endsAt.getTime()
        const gapMins = gapMs / (1000 * 60)

        // If there is a small unbookable gap (e.g., 15 mins), suggest moving the next appointment up
        if (gapMins === 15) {
          optimizations.push({
            appointmentId: next.id,
            suggestedTime: current.endsAt,
            reason: `Closes a 15-minute unbookable gap after ${current.customer?.fullName || 'a guest'}'s appointment.`,
            originalTime: next.startsAt
          })
        }
      }
    }

    return {
      date,
      totalAppointments: appointments.length,
      optimizationsFound: optimizations.length,
      optimizations
    }
  }

  /**
   * Automatically applies the proposed optimizations.
   * This would only be called if Trust Level allows Autonomous execution for schedule optimizations.
   */
  static async executeOptimizations(workspaceId: string, optimizations: any[]) {
    const results = { successful: 0, failed: 0 }

    for (const opt of optimizations) {
      try {
        await db.appointment.update({
          where: { id: opt.appointmentId },
          data: { startsAt: opt.suggestedTime }
          // We'd also update endsAt by adding the duration
        })
        results.successful++
      } catch (err) {
        console.error(`Failed to execute schedule optimization for appointment ${opt.appointmentId}`, err)
        results.failed++
      }
    }

    return results
  }
}
