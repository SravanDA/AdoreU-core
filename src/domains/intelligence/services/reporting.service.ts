import { ReportingRepository } from "../repositories/reporting.repository"
import { ReportFilters, ReportResult, SalesRow, StaffRow, ServiceRow } from "../types/reporting.types"
import { format } from "date-fns"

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
}
