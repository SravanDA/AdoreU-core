import { db } from "@/lib/db"

export class BusinessContextService {
  /**
   * Assembles the complete business context for AI reasoning,
   * pulling together current day operations, financials, team status,
   * active alerts, and business health metrics.
   */
  static async assemble(workspaceId: string) {
    const today = new Date()
    const todayStart = new Date(today.setHours(0, 0, 0, 0))
    const todayEnd = new Date(today.setHours(23, 59, 59, 999))
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)

    const [
      todayInvoices,
      mtdInvoices,
      todayAppointments,
      activeExceptions,
      staffSchedules,
      healthSnapshot,
      pendingInboxItems,
      inventoryAlerts,
      expiringMemberships
    ] = await Promise.all([
      db.invoice.findMany({ 
        where: { workspaceId, createdAt: { gte: todayStart, lt: todayEnd }, status: 'finalized' } 
      }),
      db.invoice.findMany({ 
        where: { workspaceId, createdAt: { gte: monthStart, lt: todayEnd }, status: 'finalized' } 
      }),
      db.appointment.findMany({ 
        where: { workspaceId, startsAt: { gte: todayStart, lt: todayEnd }, status: { notIn: ['cancelled', 'no_show'] } } 
      }),
      db.activeException.findMany({ 
        where: { workspaceId, resolvedAt: null }
      }),
      db.staffSchedule.findMany({ 
        where: { workspaceId, date: { gte: todayStart, lt: todayEnd } },
        include: { staff: true }
      }),
      db.healthSnapshot.findFirst({ 
        where: { workspaceId }, 
        orderBy: { snapshotAt: 'desc' } 
      }),
      db.inboxItem.findMany({ 
        where: { workspaceId, status: 'open' } 
      }),
      db.inventoryItem.findMany({ 
        where: { workspaceId, currentStock: { lte: db.inventoryItem.fields.minStock } } 
      }),
      Promise.resolve([])
    ])

    const todayRevenue = todayInvoices.reduce((sum, inv) => sum + Number(inv.totalAmount), 0)
    const mtdRevenue = mtdInvoices.reduce((sum, inv) => sum + Number(inv.totalAmount), 0)
    
    const capacityTotal = staffSchedules.length * 8 * 60 // Rough est: 8 hours per scheduled staff
    const capacityBooked = todayAppointments.reduce((sum, appt) => sum + appt.estimatedDurationMinutes, 0)

    return {
      revenue: {
        today: todayRevenue,
        mtd: mtdRevenue,
        forecast: 0 // Placeholder for ML forecast
      },
      operations: {
        appointments: todayAppointments.length,
        exceptions: activeExceptions.length,
        capacity: {
          totalMinutes: capacityTotal,
          bookedMinutes: capacityBooked,
          utilizationPercentage: capacityTotal > 0 ? (capacityBooked / capacityTotal) * 100 : 0
        }
      },
      team: {
        onDuty: staffSchedules.map(s => s.staff),
        utilization: capacityTotal > 0 ? (capacityBooked / capacityTotal) * 100 : 0 // Simplified
      },
      alerts: {
        inventory: inventoryAlerts,
        membershipsExpiring: expiringMemberships.length,
        inboxUnread: pendingInboxItems.length
      },
      health: {
        score: healthSnapshot?.score || 0,
        trend: 'stable',
        factors: healthSnapshot?.factors || {}
      },
      metadata: {
        assembledAt: new Date(),
        staleAfter: 5 * 60 * 1000 // 5 mins
      }
    }
  }
}
