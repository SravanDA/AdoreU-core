import { db } from "@/lib/db"
import { addDays, startOfMonth, endOfMonth } from "date-fns"

export const forecastEngine = {
  /**
   * Calculates Expected Revenue and Visits for the current month.
   */
  async getMonthlyForecast(workspaceId: string) {
    const today = new Date()
    const monthStart = startOfMonth(today)
    const monthEnd = endOfMonth(today)

    // 1. Realized Revenue (Invoices finalized this month)
    const realizedInvoices = await db.invoice.findMany({
      where: {
        workspaceId,
        status: { in: ["finalized", "partially_paid"] },
        createdAt: { gte: monthStart, lte: monthEnd }
      }
    })
    const realizedRevenue = realizedInvoices.reduce((sum, i) => sum + Number(i.totalAmount || 0), 0)

    // 2. Expected Revenue (Future appointments this month)
    const futureAppointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gt: today, lte: monthEnd },
        status: { in: ["booked", "confirmed"] }
      },
      include: {
        appointmentServices: { include: { service: true } }
      }
    })

    const expectedRevenue = futureAppointments.reduce((sum, appt) => {
      const apptValue = appt.appointmentServices.reduce((s, as) => s + Number(as.service.price || 0), 0)
      return sum + apptValue
    }, 0)

    // 3. Projected Quick sale / Unbooked Revenue Forecast
    const daysInMonth = monthEnd.getDate()
    const currentDay = today.getDate()
    const daysRemaining = daysInMonth - currentDay

    // Daily Revenue Velocity = Realized Revenue / currentDay (or 1 to avoid division by 0)
    const dailyVelocity = realizedRevenue / (currentDay || 1)

    // Projected Quick sale/Unbooked Revenue = dailyVelocity * daysRemaining
    const projectedUnbookedRevenue = dailyVelocity * daysRemaining

    return {
      realizedRevenue,
      bookedRevenue: expectedRevenue,
      forecastedRevenue: realizedRevenue + expectedRevenue + projectedUnbookedRevenue,
      expectedVisits: realizedInvoices.length + futureAppointments.length
    }
  }
}
