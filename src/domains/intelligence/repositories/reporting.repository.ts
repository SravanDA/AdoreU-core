import { getTenantDb } from "@/lib/tenant-db"
import { ReportFilters, SalesRow, StaffRow, ServiceRow } from "../types/reporting.types"

export class ReportingRepository {
  static async getSalesData(workspaceId: string, filters: ReportFilters): Promise<SalesRow[]> {
    const db = getTenantDb(workspaceId)
    
    // We fetch invoices and their items in the given date range
    const invoices = await db.invoice.findMany({
      where: {
        workspaceId,
        createdAt: {
          gte: filters.dateFrom,
          lte: filters.dateTo
        },
        status: { in: ['paid', 'partially_paid'] }
      },
      include: {
        items: true,
        customer: true,
        payments: true
      }
    }) as any[]

    const rows: SalesRow[] = []

    for (const invoice of invoices) {
      for (const item of invoice.items) {
        // Apply filters if any
        if (filters.staffId && item.soldByStaffId !== filters.staffId) continue;
        if (filters.itemType && filters.itemType !== 'all' && item.itemType.toLowerCase() !== filters.itemType.toLowerCase()) continue;
        // In a real app we might join to get the staff name based on soldByStaffId, 
        // for now we'll fetch team members separately and map them below if needed, 
        // or just rely on what we have.
        
        rows.push({
          id: item.id,
          date: invoice.createdAt,
          invoiceNumber: invoice.invoiceNumber,
          clientName: invoice.customer ? `${invoice.customer.firstName} ${invoice.customer.lastName}` : 'Quick sale',
          staffName: item.soldByStaffId || 'System', // Would map to real name ideally
          itemType: item.itemType,
          itemName: item.name,
          quantity: item.quantity,
          price: Number(item.unitPrice),
          discount: Number(item.discountAmount) || 0,
          tax: Number(item.taxAmount) || 0,
          total: Number(item.totalPrice)
        })
      }
    }

    return rows
  }

  static async getStaffData(workspaceId: string, filters: ReportFilters): Promise<StaffRow[]> {
    const db = getTenantDb(workspaceId)

    // Fetch team members in this workspace
    const teamMembers = await db.teamMember.findMany({
      where: { workspaceId }
    })
    
    // Fetch appointments in date range
    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: {
          gte: filters.dateFrom,
          lte: filters.dateTo
        }
      },
      include: {
        appointmentServices: true,
        invoices: true
      }
    }) as any[]

    // Group by staff member
    const staffStats = new Map<string, StaffRow>()
    for (const tm of teamMembers) {
      staffStats.set(tm.id, {
        id: tm.id,
        staffName: tm.fullName,
        totalAppointments: 0,
        completedAppointments: 0,
        completionRate: 0,
        cancellations: 0,
        noShows: 0,
        revenue: 0,
        averageTicket: 0
      })
    }

    for (const apt of appointments) {
      if (!apt.primaryStaffId) continue;
      const stats = staffStats.get(apt.primaryStaffId)
      if (!stats) continue;

      stats.totalAppointments++
      
      if (apt.status === 'completed') {
        stats.completedAppointments++
      } else if (apt.status === 'cancelled') {
        stats.cancellations++
      } else if (apt.status === 'no_show') {
        stats.noShows++
      }

      // Add revenue if completed and has invoice
      if (apt.status === 'completed' && apt.invoices && apt.invoices.length > 0) {
        stats.revenue += Number(apt.invoices[0].totalAmount)
      }
    }

    // Calculate rates
    const rows = Array.from(staffStats.values()).map(stats => {
      stats.completionRate = stats.totalAppointments > 0 ? (stats.completedAppointments / stats.totalAppointments) * 100 : 0
      stats.averageTicket = stats.completedAppointments > 0 ? stats.revenue / stats.completedAppointments : 0
      return stats
    })

    // Filter by staff if required
    if (filters.staffId) {
      return rows.filter(r => r.id === filters.staffId)
    }

    return rows
  }

  static async getServiceData(workspaceId: string, filters: ReportFilters): Promise<ServiceRow[]> {
    const db = getTenantDb(workspaceId)

    const services = await db.service.findMany({
      where: { workspaceId },
      include: { category: true }
    })

    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: {
          gte: filters.dateFrom,
          lte: filters.dateTo
        }
      },
      include: {
        appointmentServices: true
      }
    }) as any[]

    const serviceStats = new Map<string, ServiceRow>()
    for (const svc of services) {
      serviceStats.set(svc.id, {
        id: svc.id,
        serviceName: svc.name,
        categoryName: svc.category?.name || 'Uncategorized',
        totalBookings: 0,
        completed: 0,
        revenue: 0,
        averagePrice: 0
      })
    }

    for (const apt of appointments) {
      for (const aptSvc of apt.appointmentServices) {
        const stats = serviceStats.get(aptSvc.serviceId)
        if (!stats) continue;

        stats.totalBookings++
        if (apt.status === 'completed') {
          stats.completed++
          stats.revenue += Number(aptSvc.price)
        }
      }
    }

    let rows = Array.from(serviceStats.values()).map(stats => {
      stats.averagePrice = stats.completed > 0 ? stats.revenue / stats.completed : 0
      return stats
    })

    if (filters.categoryId) {
      rows = rows.filter(r => services.find(s => s.id === r.id)?.categoryId === filters.categoryId)
    }
    if (filters.serviceId) {
      rows = rows.filter(r => r.id === filters.serviceId)
    }

    return rows
  }
}
