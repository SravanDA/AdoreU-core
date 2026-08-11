import { db } from "@/lib/db"

export class ProviderContextService {
  /**
   * Assembles the complete context for a service provider (staff member),
   * including their schedule, performance, skills, and client relationships.
   */
  static async assemble(workspaceId: string, staffId: string) {
    const today = new Date()
    const todayStart = new Date(today.setHours(0, 0, 0, 0))
    const todayEnd = new Date(today.setHours(23, 59, 59, 999))

    const [
      staff,
      todaySchedule,
      todayAppointments,
      performanceMetrics,
      certifications,
      commissionRules,
      recentFeedback
    ] = await Promise.all([
      db.teamMember.findUnique({ 
        where: { id: staffId, workspaceId },
        include: { user: true, staffServices: { include: { service: true } } }
      }),
      db.staffSchedule.findFirst({ 
        where: { workspaceId, staffId, date: { gte: todayStart, lt: todayEnd } } 
      }),
      db.appointment.findMany({ 
        where: { 
          workspaceId, 
          primaryStaffId: staffId, 
          startsAt: { gte: todayStart, lt: todayEnd },
          status: { notIn: ['cancelled', 'no_show'] }
        },
        orderBy: { startsAt: 'asc' },
        include: { customer: true, appointmentServices: { include: { service: true } } }
      }),
      db.staffPerformanceProjection.findUnique({ 
        where: { staffId } // Assuming this gets populated by the ProjectionEngine later
      }),
      db.staffCertification.findMany({ 
        where: { workspaceId, staffId } 
      }),
      db.staffCommissionRule.findMany({ 
        where: { workspaceId, staffId } 
      }),
      db.feedback.findMany({ 
        where: { workspaceId, appointment: { primaryStaffId: staffId } }, 
        orderBy: { createdAt: 'desc' }, 
        take: 10 
      })
    ])

    if (!staff) {
      throw new Error(`Staff ${staffId} not found`)
    }

    // Identify VIP clients seen today
    const vipClientsToday = todayAppointments
      .filter(a => a.customer?.isVip)
      .map(a => a.customer)

    return {
      identity: {
        id: staff.id,
        name: staff.fullName,
        roleLegacy: staff.roleLegacy,
        status: staff.status,
        joinedAt: staff.createdAt
      },
      schedule: {
        isWorkingToday: !!todaySchedule,
        shiftStart: todaySchedule?.startsAt || null,
        shiftEnd: todaySchedule?.endsAt || null,
        appointments: todayAppointments.map(a => ({
          id: a.id,
          time: a.startsAt,
          customerName: a.customer?.fullName || 'Quick sale',
          isVip: a.customer?.isVip || false,
          status: a.status
        }))
      },
      performance: {
        clientRetentionRate: performanceMetrics?.clientRetentionRate ? Number(performanceMetrics.clientRetentionRate) : 0,
        rebookingRate: performanceMetrics?.rebookingRate ? Number(performanceMetrics.rebookingRate) : 0,
        averageTicket: performanceMetrics?.averageTicket ? Number(performanceMetrics.averageTicket) : 0,
        satisfactionScore: performanceMetrics?.satisfactionScore ? Number(performanceMetrics.satisfactionScore) : 0,
        recentFeedback
      },
      skills: {
        services: staff.staffServices.map(ss => ss.service.name),
        certifications: certifications.map(c => ({
          name: c.name,
          expiresAt: c.expiresAt,
          isExpired: c.expiresAt ? c.expiresAt < new Date() : false
        }))
      },
      relationships: {
        vipClientsToday
      },
      compensation: {
        commissionRules
      },
      metadata: {
        assembledAt: new Date(),
        staleAfter: 5 * 60 * 1000 // 5 mins
      }
    }
  }
}
