import { db } from "@/lib/db"

export const SmartQueryService = {
  async guestsNeedingAttention(workspaceId: string) {
    return db.customer.findMany({
      where: {
        workspaceId,
        relationshipHealth: { in: ['at_risk', 'overdue'] }
      },
      take: 10,
      orderBy: { lastVisitDate: 'asc' }
    })
  },

  async expiringMemberships(workspaceId: string, withinDays: number = 14) {
    const threshold = new Date()
    threshold.setDate(threshold.getDate() + withinDays)
    
    return Promise.resolve([]) as any; // db.customerMembership is removed from schema
  },

  async stalledJourneys(workspaceId: string) {
    return db.customerJourney.findMany({
      where: {
        workspaceId,
        status: 'active',
        healthState: { in: ['at_risk', 'critical'] }
      },
      include: { customer: true }
    })
  },

  async todaysPriorities(workspaceId: string) {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date()
    end.setHours(23, 59, 59, 999)

    return db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: start, lte: end },
        customer: { isVip: true }
      },
      include: { customer: true }
    })
  }
}
