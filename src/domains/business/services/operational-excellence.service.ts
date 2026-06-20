import { db } from "@/lib/db"
import type { OperationalExcellence, HealthStatus } from "../types/business.types"

export const operationalExcellenceService = {

  async getOperationalExcellence(workspaceId: string): Promise<OperationalExcellence> {

    const last30Days = new Date()
    last30Days.setDate(last30Days.getDate() - 30)
    const now = new Date()

    // Fetch all needed data in parallel
    const [
      appointments,
      completedWithFutureBooking,
      totalCompleted30Days,
      finalizedInvoiceCount,
      // Average delay: difference between scheduled startsAt and actualStartTime (in_service transition)
      // We proxy this using checkedInAt vs startsAt for available records
      checkedInAppointments,
    ] = await Promise.all([
      // All appointments last 30 days for base rates
      db.appointment.findMany({
        where: { workspaceId, startsAt: { gte: last30Days }, deletedAt: null },
        select: { status: true, startsAt: true, checkedInAt: true, serviceStartedAt: true },
      }),
      // Completed appts in last 30 days where the customer has a FUTURE appointment → rebooking signal
      db.appointment.count({
        where: {
          workspaceId,
          status: "completed",
          startsAt: { gte: last30Days },
          customer: {
            appointments: {
              some: {
                startsAt: { gt: now },
                status: { notIn: ["cancelled", "no_show"] },
              },
            },
          },
        },
      }),
      // All completed in last 30 days
      db.appointment.count({
        where: { workspaceId, status: "completed", startsAt: { gte: last30Days } },
      }),
      // Finalized invoices in last 30 days (for checkoutCompletionRate)
      db.invoice.count({
        where: {
          workspaceId,
          status: { in: ["paid", "finalized"] },
          createdAt: { gte: last30Days },
        },
      }),
      // Appointments with both scheduled time and actual check-in time (to calculate delay)
      db.appointment.findMany({
        where: {
          workspaceId,
          startsAt: { gte: last30Days },
          checkedInAt: { not: null },
          status: { notIn: ["cancelled", "no_show"] },
        },
        select: { startsAt: true, checkedInAt: true, serviceStartedAt: true },
        take: 200, // Cap to avoid memory bloat
      }),
    ])

    const total = appointments.length
    if (total === 0) {
      return {
        averageServiceDelayMinutes: 0,
        appointmentCompletionRate: 100,
        checkoutCompletionRate: 100,
        rebookingCompliance: 0,
        noShowTrend: "stable",
        staffUtilizationHealth: "healthy",
        resourceUtilizationHealth: "healthy",
      }
    }

    const completed = appointments.filter(a => a.status === "completed").length
    const noShows = appointments.filter(a => a.status === "no_show").length

    // Appointment completion rate
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 100

    // Checkout completion rate: finalized invoices vs completed appointments
    const checkoutCompletionRate = totalCompleted30Days > 0
      ? Math.round((finalizedInvoiceCount / totalCompleted30Days) * 100)
      : 100

    // Rebooking compliance: what % of completed visits have a future appointment
    const rebookingCompliance = totalCompleted30Days > 0
      ? Math.round((completedWithFutureBooking / totalCompleted30Days) * 100)
      : 0

    // Average service delay: median of (checkedInAt - startsAt) in minutes
    // Use serviceStartedAt if available, otherwise checkedInAt as proxy
    let totalDelayMinutes = 0
    let delayCount = 0
    for (const appt of checkedInAppointments) {
      const startRef = appt.serviceStartedAt ?? appt.checkedInAt
      if (startRef && appt.startsAt) {
        const delayMs = new Date(startRef).getTime() - new Date(appt.startsAt).getTime()
        const delayMin = delayMs / 60000
        // Only count positive delays up to 120 minutes (outlier guard)
        if (delayMin > 0 && delayMin <= 120) {
          totalDelayMinutes += delayMin
          delayCount++
        }
      }
    }
    const averageServiceDelayMinutes = delayCount > 0 ? Math.round(totalDelayMinutes / delayCount) : 0

    // No-show trend
    const noShowRate = total > 0 ? noShows / total : 0
    const noShowTrend: OperationalExcellence["noShowTrend"] = noShowRate > 0.1 ? "increasing" : "stable"

    // Staff utilization health: derived from completion rate proxy
    const staffUtilizationHealth: HealthStatus =
      completionRate >= 85 ? "healthy" : completionRate >= 70 ? "watch" : "at_risk"

    // Resource utilization: derived from checkout completion (how often a completed visit gets an invoice)
    const resourceUtilizationHealth: HealthStatus =
      checkoutCompletionRate >= 90 ? "excellent" : checkoutCompletionRate >= 75 ? "healthy" : "watch"

    return {
      averageServiceDelayMinutes,
      appointmentCompletionRate: completionRate,
      checkoutCompletionRate,
      rebookingCompliance,
      noShowTrend,
      staffUtilizationHealth,
      resourceUtilizationHealth,
    }
  },
}
