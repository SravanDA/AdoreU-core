import { ReportingRepository } from "../repositories/reporting.repository"
import { ReportFilters, ReportResult, SalesRow, StaffRow, ServiceRow, RetentionRow, ForecastRow, UtilizationRow } from "../types/reporting.types"
import { format } from "date-fns"
import { retentionMetrics } from "@/domains/customers/metrics/retention.metrics"
import { forecastEngine } from "@/domains/intelligence/forecasting/forecast.service"
export class ReportingService {
  static async salesSummary(workspaceId: string, filters: ReportFilters): Promise<ReportResult<SalesRow>> {
    const rows = await ReportingRepository.getSalesData(workspaceId, filters)

    let totalRevenue = 0
    let totalItems = 0
    const salesByDay = new Map<string, number>()

    rows.forEach(row => {
      totalRevenue += row.total
      totalItems += row.quantity
      
      const dayLabel = format(row.date, 'MMM dd')
      salesByDay.set(dayLabel, (salesByDay.get(dayLabel) || 0) + row.total)
    })

    const chartData = Array.from(salesByDay.entries()).map(([label, value]) => ({
      label,
      value
    }))

    return {
      rows,
      totals: {
        totalRevenue,
        totalItems,
        averageTicket: rows.length > 0 ? totalRevenue / rows.length : 0
      },
      chartData,
      meta: {
        generatedAt: new Date(),
        filters
      }
    }
  }

  static async staffPerformance(workspaceId: string, filters: ReportFilters): Promise<ReportResult<StaffRow>> {
    const rows = await ReportingRepository.getStaffData(workspaceId, filters)

    let totalAppointments = 0
    let totalRevenue = 0
    let totalCompleted = 0

    const chartData = rows.map(row => {
      totalAppointments += row.totalAppointments
      totalRevenue += row.revenue
      totalCompleted += row.completedAppointments

      return {
        label: row.staffName,
        value: row.revenue, // Default chart shows revenue per staff
        secondaryValue: row.totalAppointments
      }
    })

    return {
      rows,
      totals: {
        totalAppointments,
        totalRevenue,
        averageCompletionRate: totalAppointments > 0 ? (totalCompleted / totalAppointments) * 100 : 0
      },
      chartData,
      meta: {
        generatedAt: new Date(),
        filters
      }
    }
  }

  static async servicePerformance(workspaceId: string, filters: ReportFilters): Promise<ReportResult<ServiceRow>> {
    const rows = await ReportingRepository.getServiceData(workspaceId, filters)

    let totalBookings = 0
    let totalRevenue = 0

    // Sort by revenue descending for the chart
    const sortedRows = [...rows].sort((a, b) => b.revenue - a.revenue)
    
    // Top 10 services for chart
    const chartData = sortedRows.slice(0, 10).map(row => {
      return {
        label: row.serviceName,
        value: row.revenue,
        secondaryValue: row.totalBookings
      }
    })

    rows.forEach(row => {
      totalBookings += row.totalBookings
      totalRevenue += row.revenue
    })

    return {
      rows: sortedRows, // Return sorted by default
      totals: {
        totalBookings,
        totalRevenue,
        uniqueServices: rows.length
      },
      chartData,
      meta: {
        generatedAt: new Date(),
        filters
      }
    }
  }

  static async retentionSummary(workspaceId: string, filters: ReportFilters): Promise<ReportResult<RetentionRow>> {
    const metrics = await retentionMetrics.getDashboardRetentionRollup(workspaceId)
    
    const row: RetentionRow = {
      id: "current",
      period: "Current 90 Days",
      newClients: metrics.newCustomers90Days,
      returningClients: metrics.active90Days - metrics.newCustomers90Days,
      totalActive: metrics.totalCustomers,
      retentionRate: metrics.retentionRate90Days
    }

    return {
      rows: [row],
      totals: {
        totalCustomers: metrics.totalCustomers,
        active90Days: metrics.active90Days,
        vipCount: metrics.vipCount
      },
      chartData: [
        { label: "Retained", value: metrics.active90Days },
        { label: "Churned", value: metrics.totalCustomers > metrics.active90Days ? metrics.totalCustomers - metrics.active90Days : 0 }
      ],
      meta: { generatedAt: new Date(), filters }
    }
  }

  static async forecastSummary(workspaceId: string, filters: ReportFilters): Promise<ReportResult<ForecastRow>> {
    const forecast = await forecastEngine.getMonthlyForecast(workspaceId)
    
    const row: ForecastRow = {
      id: "current-month",
      period: format(new Date(), 'MMMM yyyy'),
      realizedRevenue: forecast.realizedRevenue,
      bookedRevenue: forecast.bookedRevenue,
      projectedRevenue: forecast.forecastedRevenue
    }

    return {
      rows: [row],
      totals: {
        realizedRevenue: forecast.realizedRevenue,
        expectedRevenue: forecast.bookedRevenue,
        projectedRevenue: forecast.forecastedRevenue
      },
      chartData: [
        { label: "Realized", value: forecast.realizedRevenue },
        { label: "Booked", value: forecast.bookedRevenue },
        { label: "Projected Gap", value: Math.max(0, forecast.forecastedRevenue - forecast.realizedRevenue - forecast.bookedRevenue) }
      ],
      meta: { generatedAt: new Date(), filters }
    }
  }

  static async utilizationSummary(workspaceId: string, filters: ReportFilters): Promise<ReportResult<UtilizationRow>> {
    const { getTenantDb } = await import("@/lib/tenant-db");
    const tdb = getTenantDb(workspaceId);
    
    // Fetch team members
    const teamMembers = await tdb.teamMember.findMany({ where: { workspaceId } })
    const appointments = await tdb.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: filters.dateFrom, lte: filters.dateTo },
        status: { in: ['booked', 'confirmed', 'completed'] }
      }
    })
    
    // Fetch staff shifts to calculate actual scheduled hours
    const shifts = await tdb.shift.findMany({
      where: {
        workspaceId,
        date: { gte: filters.dateFrom, lte: filters.dateTo },
        status: { notIn: ['cancelled', 'no_show'] }
      }
    })

    const rows: UtilizationRow[] = []
    let totalScheduled = 0
    let totalBooked = 0

    for (const tm of teamMembers) {
      const memberShifts = shifts.filter((s: any) => s.teamMemberId === tm.id)
      let scheduledHours = 0
      for (const shift of memberShifts) {
        const start = new Date(shift.startTime)
        const end = new Date(shift.endTime)
        const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
        const breakHours = (shift.breakMinutes || 0) / 60
        scheduledHours += (duration - breakHours)
      }

      const bookedMinutes = appointments
        .filter((a: any) => a.primaryStaffId === tm.id)
        .reduce((sum: number, a: any) => sum + (a.estimatedDurationMinutes || 0), 0)
      
      const bookedHours = bookedMinutes / 60
      const utilRate = scheduledHours > 0 ? (bookedHours / scheduledHours) * 100 : 0
      
      rows.push({
        id: tm.id,
        staffName: tm.fullName,
        scheduledHours,
        bookedHours: Math.round(bookedHours * 10) / 10,
        utilizationRate: utilRate
      })

      totalScheduled += scheduledHours
      totalBooked += bookedHours
    }

    const waitlistTotal = await tdb.waitlistEntry.count({
      where: { workspaceId, createdAt: { gte: filters.dateFrom, lte: filters.dateTo } }
    })
    const waitlistFulfilled = await tdb.waitlistEntry.count({
      where: { workspaceId, status: 'fulfilled', createdAt: { gte: filters.dateFrom, lte: filters.dateTo } }
    })

    const chartData = rows.map(r => ({
      label: r.staffName,
      value: r.utilizationRate,
      secondaryValue: r.bookedHours
    }))

    return {
      rows,
      totals: {
        overallUtilization: totalScheduled > 0 ? (totalBooked / totalScheduled) * 100 : 0,
        waitlistTotal,
        waitlistFulfilled
      },
      chartData,
      meta: { generatedAt: new Date(), filters }
    }
  }
}
