import { db } from "@/lib/db"
import { publishEvent } from "@/lib/events"

export class GuestReturnEvaluatorService {
  /**
   * Evaluates a customer's return timing against their expected return date.
   */
  static async evaluate(workspaceId: string, customerId: string, visitDate: Date) {
    const customer = await db.customer.findUnique({
      where: { id: customerId, workspaceId }
    })
    const lifecycle = await db.customerLifecycle.findUnique({
      where: { customerId }
    })

    if (!customer) return

    const expectedReturn = lifecycle?.expectedNextVisitDate
    
    // We already know they returned because a visit was created.
    // Publish a base guest.returned event.
    // For this we need to compute days since last visit. Since the new visit might already be recorded,
    // we use the previous visit. Actually, the visit.created event was just fired.
    
    const visits = await db.visit.findMany({
      where: { workspaceId, customerId },
      orderBy: { visitDate: 'desc' },
      take: 2
    })

    let daysSinceLastVisit = 0
    if (visits.length === 2) {
      daysSinceLastVisit = Math.floor((visits[0].visitDate.getTime() - visits[1].visitDate.getTime()) / (1000 * 3600 * 24))
    }

    await publishEvent({
      workspaceId,
      type: "guest.returned",
      entityType: "customer",
      entityId: customerId,
      payload: { daysSinceLastVisit }
    })

    // Now evaluate timing
    if (expectedReturn) {
      const diffDays = Math.floor((visitDate.getTime() - expectedReturn.getTime()) / (1000 * 3600 * 24))
      
      if (diffDays < -14) {
        // Returned more than 2 weeks early
        // We'll just use guest.returned for now, but we can add logic to create a signal
        await db.customerSignal.create({
          data: {
            workspaceId,
            customerId,
            signalType: 'opportunity',
            signalCategory: 'engagement',
            title: 'Early Returner',
            description: `Returned ${Math.abs(diffDays)} days earlier than expected.`,
            status: 'open',
            priority: 'medium'
          }
        })
      } else if (diffDays > 14) {
        // Returned more than 2 weeks late
        await db.customerSignal.create({
          data: {
            workspaceId,
            customerId,
            signalType: 'risk',
            signalCategory: 'engagement',
            title: 'Late Returner',
            description: `Returned ${diffDays} days later than expected.`,
            status: 'open',
            priority: 'high'
          }
        })
      }
    }
  }
}
