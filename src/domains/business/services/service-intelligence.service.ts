import { db } from "@/lib/db"
import type { ServiceIntelligence } from "../types/business.types"

export const serviceIntelligenceService = {
  
  async getServiceIntelligence(workspaceId: string): Promise<ServiceIntelligence> {
    const last30Days = new Date()
    last30Days.setDate(last30Days.getDate() - 30)
    const prev30Days = new Date(last30Days)
    prev30Days.setDate(prev30Days.getDate() - 30)

    // 1. Most Profitable (highest revenue in last 30 days)
    const profitableAgg = await db.invoiceItem.groupBy({
      by: ['itemId'],
      where: {
        itemType: 'service',
        invoice: { workspaceId, status: 'paid', finalizedAt: { gte: last30Days } }
      },
      _sum: { totalPrice: true },
      orderBy: { _sum: { totalPrice: 'desc' } },
      take: 1
    })
    const mostProfitableServiceId = profitableAgg.length > 0 ? profitableAgg[0].itemId : "unknown"

    // 2. Fastest Growing (MoM booking delta)
    const currPeriod = await db.appointmentService.groupBy({
      by: ['serviceId'],
      where: { appointment: { workspaceId, startsAt: { gte: last30Days }, status: { notIn: ['cancelled', 'no_show'] } } },
      _count: { id: true }
    })
    const prevPeriod = await db.appointmentService.groupBy({
      by: ['serviceId'],
      where: { appointment: { workspaceId, startsAt: { gte: prev30Days, lt: last30Days }, status: { notIn: ['cancelled', 'no_show'] } } },
      _count: { id: true }
    })
    
    let fastestGrowingServiceId = "unknown"
    let maxGrowth = -Infinity
    for (const curr of currPeriod) {
      const prev = prevPeriod.find(p => p.serviceId === curr.serviceId)
      const prevCount = prev ? prev._count.id : 0
      const currCount = curr._count.id
      if (prevCount >= 3) {
        const growth = (currCount - prevCount) / prevCount
        if (growth > maxGrowth) {
          maxGrowth = growth
          fastestGrowingServiceId = curr.serviceId
        }
      } else if (prevCount < 3 && currCount > 5) {
        if (currCount > maxGrowth) {
          maxGrowth = currCount
          fastestGrowingServiceId = curr.serviceId
        }
      }
    }

    // 3. Highest Retention (booked by customers with healthy/excellent relationship)
    // As a proxy, find the service with the most completed appointments from healthy/excellent customers
    const retentionAgg = await db.appointmentService.groupBy({
      by: ['serviceId'],
      where: {
        appointment: {
          workspaceId,
          status: 'completed',
          startsAt: { gte: last30Days },
          customer: { relationshipHealth: { in: ['healthy'] } }
        }
      },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 1
    })
    const highestRetentionServiceId = retentionAgg.length > 0 ? retentionAgg[0].serviceId : "unknown"

    // 4. Highest Rebooking (booked by customers who have future appointments)
    const now = new Date()
    // We cannot easily do nested relational exists in groupBy, so we use findMany and aggregate in JS
    const rebookingAppts = await db.appointmentService.findMany({
      where: {
        appointment: {
          workspaceId,
          status: 'completed',
          startsAt: { gte: last30Days },
          customer: { appointments: { some: { startsAt: { gt: now }, status: { notIn: ['cancelled', 'no_show'] } } } }
        }
      },
      select: { serviceId: true }
    })
    const rebookCounts: Record<string, number> = {}
    let highestRebookingServiceId = "unknown"
    let maxRebookCount = 0
    for (const a of rebookingAppts) {
      rebookCounts[a.serviceId] = (rebookCounts[a.serviceId] || 0) + 1
      if (rebookCounts[a.serviceId] > maxRebookCount) {
        maxRebookCount = rebookCounts[a.serviceId]
        highestRebookingServiceId = a.serviceId
      }
    }

    // 5. Highest Inventory Consumption (sum of default quantities in ServiceProduct)
    const inventoryAgg = await db.serviceProduct.groupBy({
      by: ['serviceId'],
      where: { service: { workspaceId } },
      _sum: { quantityConsumed: true },
      orderBy: { _sum: { quantityConsumed: 'desc' } },
      take: 1
    })
    const highestInventoryConsumptionServiceId = inventoryAgg.length > 0 ? inventoryAgg[0].serviceId : "unknown"

    // 6. Most Staff Dependent (service with fewest staff able to perform it, but actively booked)
    // First find services booked recently to filter out dead services
    const activeServices = new Set(currPeriod.map(c => c.serviceId))
    const staffDepAgg = await db.staffService.groupBy({
      by: ['serviceId'],
      where: { service: { workspaceId } },
      _count: { staffId: true },
      orderBy: { _count: { staffId: 'asc' } },
    })
    let mostStaffDependentServiceId = "unknown"
    for (const s of staffDepAgg) {
      if (activeServices.has(s.serviceId)) {
        mostStaffDependentServiceId = s.serviceId
        break
      }
    }

    return {
      mostProfitableServiceId,
      fastestGrowingServiceId,
      highestRetentionServiceId,
      highestRebookingServiceId,
      highestInventoryConsumptionServiceId,
      mostStaffDependentServiceId,
    }
  }
}
