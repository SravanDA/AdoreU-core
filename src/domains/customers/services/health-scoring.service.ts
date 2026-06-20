import { db } from "@/lib/db"
import { eventBus, EventTypes } from "@/lib/events"

export const healthScoringService = {
  async evaluateCustomer(workspaceId: string, customerId: string) {
    const customer = await db.customer.findUnique({
      where: { id: customerId },
      include: {
        memberships: {
          where: { status: "active" },
        },
        packages: {
          where: { status: "active" },
        },
      },
    })

    if (!customer || customer.workspaceId !== workspaceId) {
      throw new Error("Customer not found")
    }

    // 1. Recency
    let recencyScore = 0
    if (customer.lastVisitDate) {
      const daysSinceVisit = Math.floor(
        (Date.now() - new Date(customer.lastVisitDate).getTime()) / (1000 * 60 * 60 * 24)
      )
      if (daysSinceVisit <= 30) recencyScore = 35
      else if (daysSinceVisit <= 60) recencyScore = 20
      else if (daysSinceVisit <= 90) recencyScore = 5
      else recencyScore = 0
    }

    // 2. Frequency
    let frequencyScore = 0
    if (customer.totalVisits > 1 && customer.lastVisitDate) {
      // Calculate first visit approx using createdAt if we don't have firstVisitDate
      const firstVisit = new Date(customer.createdAt).getTime()
      const lastVisit = new Date(customer.lastVisitDate).getTime()
      const daysBetween = (lastVisit - firstVisit) / (1000 * 60 * 60 * 24)
      const avgDaysBetweenVisits = daysBetween / (customer.totalVisits - 1)
      
      if (avgDaysBetweenVisits <= 28) frequencyScore = 20
      else if (avgDaysBetweenVisits <= 56) frequencyScore = 10
      else frequencyScore = 0
    }

    // 3. Commitment
    let commitmentScore = 0
    if (customer.memberships && customer.memberships.length > 0) {
      commitmentScore += 15
    }
    if (customer.packages && customer.packages.length > 0) {
      commitmentScore += 10
    }

    // 4. LTV
    let ltvScore = 0
    const ltv = Number(customer.lifetimeValue)
    if (ltv > 50000) ltvScore = 20
    else if (ltv > 20000) ltvScore = 15
    else if (ltv > 10000) ltvScore = 5

    const totalScore = recencyScore + frequencyScore + commitmentScore + ltvScore

    // Determine Health and VIP
    let healthStatus = "active"
    let autoVip = false

    if (totalScore >= 90) {
      healthStatus = "healthy"
      autoVip = true
    } else if (totalScore >= 75) {
      healthStatus = "healthy"
      autoVip = true
    } else if (totalScore >= 50) {
      healthStatus = "healthy"
    } else if (totalScore >= 25) {
      healthStatus = "active"
    } else if (totalScore >= 10) {
      healthStatus = "at_risk"
    } else {
      healthStatus = "lost"
    }

    // Apply Manual Override
    let finalVipStatus = autoVip
    if (customer.vipOverride === "manual_vip") {
      finalVipStatus = true
    } else if (customer.vipOverride === "manual_revoked") {
      finalVipStatus = false
    }

    // Update Customer if changed
    if (
      customer.relationshipHealth !== healthStatus ||
      customer.isVip !== finalVipStatus
    ) {
      const previousHealth = customer.relationshipHealth
      const previousVip = customer.isVip

      await db.customer.update({
        where: { id: customer.id },
        data: {
          relationshipHealth: healthStatus as any,
          isVip: finalVipStatus,
        },
      })

      // Emit health change event
      if (previousHealth !== healthStatus) {
        await eventBus.emit(EventTypes.CUSTOMER_HEALTH_CHANGED, {
          type: EventTypes.CUSTOMER_HEALTH_CHANGED,
          workspaceId,
          entityType: "customer",
          entityId: customerId,
          timestamp: new Date(),
          payload: { previousHealth, newHealth: healthStatus, score: totalScore },
        })
      }

      // Emit VIP status change event
      if (previousVip !== finalVipStatus) {
        await eventBus.emit(EventTypes.CUSTOMER_VIP_STATUS_CHANGED, {
          type: EventTypes.CUSTOMER_VIP_STATUS_CHANGED,
          workspaceId,
          entityType: "customer",
          entityId: customerId,
          timestamp: new Date(),
          payload: { previousVip, newVip: finalVipStatus, reason: autoVip ? "auto" : customer.vipOverride },
        })
      }
    }

    return {
      score: totalScore,
      healthStatus,
      isVip: finalVipStatus,
      breakdown: {
        recencyScore,
        frequencyScore,
        commitmentScore,
        ltvScore,
      },
    }
  },
}
