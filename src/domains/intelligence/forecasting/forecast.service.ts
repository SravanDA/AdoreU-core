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

    // 3. Journey & Membership Forecast
    // Simplified for Lite: Value of active packages / journeys
    const activePackages: any[] = []
    
    // We assume 10% of remaining package value will be redeemed this month
    const packageBurnForecast = activePackages.reduce((sum, pkg) => {
      const remaining = Number(pkg.paidAmount || 0) // rough mock
      return sum + (remaining * 0.1)
    }, 0)

    return {
      realizedRevenue,
      bookedRevenue: expectedRevenue,
      forecastedRevenue: realizedRevenue + expectedRevenue + packageBurnForecast,
      expectedVisits: realizedInvoices.length + futureAppointments.length
    }
  }
}
