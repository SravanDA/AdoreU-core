import { db } from '../../../lib/db'

export class StaffROIService {
  static async calculateStaffROI(workspaceId: string, options: { dateFrom: Date, dateTo: Date }) {
    const teamMembers = await db.teamMember.findMany({
      where: { 
        workspaceId,
        fullName: {
          not: {
            startsWith: 'Test '
          }
        }
      },
      include: { user: true }
    })

    const invoiceItems = await db.invoiceItem.findMany({
      where: {
        workspaceId,
        createdAt: { gte: options.dateFrom, lte: options.dateTo },
        soldByStaffId: { not: null }
      }
    })

    return teamMembers.map(member => {
      const memberItems = invoiceItems.filter(item => item.soldByStaffId === member.id)
      
      let totalRevenue = 0
      let retailRevenue = 0

      for (const item of memberItems) {
        const itemTotal = Number(item.totalPrice)
        totalRevenue += itemTotal
        if (item.itemType === 'product') {
          retailRevenue += itemTotal
        }
      }

      const retailRatio = totalRevenue > 0 ? (retailRevenue / totalRevenue) * 100 : 0
      const retentionRate = 0 // Remove dummy data, requires separate retention analysis query

      return {
        staffId: member.id,
        staffName: member.displayName || member.fullName || member.user?.fullName || 'Unknown',
        avatarUrl: member.avatarUrl || member.user?.avatarUrl || null,
        totalRevenue,
        retailRatio,
        retentionRate
      }
    }).sort((a, b) => b.totalRevenue - a.totalRevenue)
  }

  static async forecastCommissions(workspaceId: string, lookaheadDays: number) {
    const teamMembers = await db.teamMember.findMany({
      where: { workspaceId },
      include: {
        user: true,
        commissionRules: true
      }
    })

    const futureDate = new Date()
    futureDate.setDate(futureDate.getDate() + lookaheadDays)

    const upcomingAppointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: new Date(), lte: futureDate },
        status: { in: ['booked', 'confirmed'] }
      },
      include: {
        appointmentServices: true
      }
    })

    let totalProjectedLiability = 0
    const staffBreakdown = teamMembers.map(member => {
      // Find rules
      const rule = member.commissionRules[0] // Simplify for MVP
      let projectedCommission = 0

      // Find appointments
      const memberAppointments = upcomingAppointments.filter(app => app.primaryStaffId === member.id)

      for (const app of memberAppointments) {
        // Calculate total service revenue
        const revenue = app.appointmentServices.reduce((sum, s) => sum + Number(s.price), 0)
        
        if (rule && rule.commissionType === 'percentage') {
          projectedCommission += revenue * (Number(rule.rate) / 100)
        }
      }

      totalProjectedLiability += projectedCommission

      return {
        staffId: member.id,
        staffName: member.user?.fullName || 'Unknown',
        projectedCommission
      }
    })

    return {
      totalProjectedLiability,
      staffBreakdown
    }
  }

  static async getDailyTopPerformers(workspaceId: string, options: { dateFrom: Date, dateTo: Date }) {
    const teamMembers = await db.teamMember.findMany({
      where: { 
        workspaceId,
        fullName: { not: { startsWith: 'Test ' } }
      }
    })

    const invoiceItems = await db.invoiceItem.findMany({
      where: {
        workspaceId,
        createdAt: { gte: options.dateFrom, lte: options.dateTo },
        soldByStaffId: { not: null }
      }
    })

    // Group items by date (YYYY-MM-DD) and staffId
    const dailyRevenue: Record<string, Record<string, number>> = {}
    
    for (const item of invoiceItems) {
      const dateKey = item.createdAt.toISOString().split('T')[0]
      const staffId = item.soldByStaffId!
      
      if (!dailyRevenue[dateKey]) dailyRevenue[dateKey] = {}
      if (!dailyRevenue[dateKey][staffId]) dailyRevenue[dateKey][staffId] = 0
      
      dailyRevenue[dateKey][staffId] += Number(item.totalPrice)
    }

    const { eachDayOfInterval, format } = require('date-fns')
    const days = eachDayOfInterval({ start: options.dateFrom, end: options.dateTo })

    const result = days.map((day: Date) => {
      const dateKey = format(day, 'yyyy-MM-dd')
      const dayData = dailyRevenue[dateKey] || {}
      
      let topStaffId = null
      let topRevenue = 0
      
      for (const [staffId, revenue] of Object.entries(dayData)) {
        if (revenue > topRevenue) {
          topRevenue = revenue
          topStaffId = staffId
        }
      }
      
      const winner = topStaffId ? teamMembers.find(m => m.id === topStaffId) : null
      
      return {
        date: dateKey,
        winnerId: topStaffId,
        winnerName: winner ? (winner.displayName || winner.fullName) : null,
        revenue: topRevenue
      }
    })

    return result
  }
}
