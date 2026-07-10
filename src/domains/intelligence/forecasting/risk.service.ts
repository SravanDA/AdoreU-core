import { db } from "@/lib/db"
import { eventBus, EventTypes } from "@/lib/events"
import { subDays, startOfDay } from "date-fns"

export const riskEngine = {
  /**
   * Scans for systemic risks (Churn, No-Show patterns, Journey abandonment)
   */
  async scanSystemicRisks(workspaceId: string) {
    const risks = []

    // 1. Churn Risk
    // Guests with > 3 past visits but haven't visited in 90 days
    const ninetyDaysAgo = subDays(startOfDay(new Date()), 90)
    const atRiskCustomers = await db.customer.findMany({
      where: {
        workspaceId,
        lastVisitDate: { lt: ninetyDaysAgo },
        status: "active"
      },
      include: {
        _count: {
          select: { appointments: { where: { status: "checkout_pending" } } } // Proxy for completed
        }
      }
    })

    const highValueChurners = atRiskCustomers.filter(c => c._count.appointments >= 3)
    
    for (const c of highValueChurners) {
      risks.push({
        type: "churn_risk",
        customerId: c.id,
        description: `High-value guest ${c.fullName} hasn't visited in over 90 days.`
      })

      await eventBus.emit("RISK_DETECTED", {
        type: "RISK_DETECTED",
        workspaceId,
        entityType: "customer",
        entityId: c.id,
        timestamp: new Date(),
        payload: { type: "churn_risk", daysSinceLastVisit: 90 }
      })
    }

    // 2. Journey Abandonment
    const thirtyDaysAgo = subDays(startOfDay(new Date()), 30)
    const abandonedJourneys = await db.customerJourney.findMany({
      where: {
        workspaceId,
        status: "active",
        startDate: { lt: thirtyDaysAgo }
      },
      include: { customer: true, template: true }
    })

    for (const j of abandonedJourneys) {
      risks.push({
        type: "journey_abandonment",
        customerId: j.customerId,
        description: `${j.customer?.fullName || "Guest"} stalled on ${j.template?.name || "Journey"}. Needs intervention.`
      })
    }

    return risks
  }
}
