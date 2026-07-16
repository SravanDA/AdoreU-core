import { db } from '../../../lib/db'

export class CustomerLTVService {
  static async getTopVIPs(workspaceId: string, limit: number = 10) {
    const customers = await db.customer.findMany({
      where: { workspaceId },
      orderBy: { lifetimeValue: 'desc' },
      take: limit,
      select: {
        id: true,
        fullName: true,
        lifetimeValue: true,
        totalVisits: true,
        lastVisitDate: true,
        relationshipHealth: true,
      }
    })
    return customers
  }

  static async getChurnRadar(workspaceId: string) {
    // Group customers by relationship health and aggregate their LTV
    const grouped = await db.customer.groupBy({
      by: ['relationshipHealth'],
      where: { workspaceId },
      _count: { id: true },
      _sum: { lifetimeValue: true }
    })

    return grouped.map(group => ({
      healthStatus: group.relationshipHealth,
      customerCount: group._count.id,
      revenueAtRisk: Number(group._sum.lifetimeValue || 0)
    }))
  }
}
