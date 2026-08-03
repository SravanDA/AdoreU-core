import { db } from "@/lib/db"

export class SignalEngineService {
  /**
   * Generates or updates signals for a customer based on their recent activity.
   */
  static async evaluateCustomer(workspaceId: string, customerId: string) {
    const customer = await db.customer.findUnique({
      where: { id: customerId, workspaceId },
      include: { visits: { orderBy: { visitDate: 'desc' }, take: 2 } }
    })
    
    if (!customer) return

    const now = new Date()

    // 1. AtRisk Signal
    if (customer.lastVisitDate) {
      const daysSinceVisit = Math.floor((now.getTime() - customer.lastVisitDate.getTime()) / (1000 * 3600 * 24))
      
      // If a regular customer hasn't visited in 90 days
      if (daysSinceVisit >= 90 && (customer.totalVisits || 0) > 3) {
        await this.upsertSignal(workspaceId, customerId, 'churn_risk', 'risk', 'High Churn Risk', `Customer has not visited in ${daysSinceVisit} days.`)
      } else {
        await this.resolveSignal(workspaceId, customerId, 'churn_risk')
      }
    }

    // 2. UpcomingMilestone Signal
    const visits = customer.totalVisits || 0
    if (visits === 9) {
      // Next visit is 10th (milestone)
      await this.upsertSignal(workspaceId, customerId, 'milestone_approaching', 'opportunity', '10th Visit Approaching', 'Customer will reach 10 visits on their next booking.')
    } else {
      await this.resolveSignal(workspaceId, customerId, 'milestone_approaching')
    }

    // 3. BookingGap Signal
    if (customer.visits.length === 2) {
      const lastVisit = customer.visits[0]
      const prevVisit = customer.visits[1]
      
      const gap = Math.floor((lastVisit.visitDate.getTime() - prevVisit.visitDate.getTime()) / (1000 * 3600 * 24))
      // If gap is unusually short, maybe an opportunity for a package
      if (gap <= 14) {
        await this.upsertSignal(workspaceId, customerId, 'frequent_visitor', 'opportunity', 'High Frequency Visitor', 'Visiting every 2 weeks. Prime candidate for a membership.')
      }
    }
  }

  private static async upsertSignal(workspaceId: string, customerId: string, code: string, type: string, title: string, description: string) {
    const existing = await db.customerSignal.findFirst({
      where: { workspaceId, customerId, status: 'open', title } // Simplistic check
    })

    if (!existing) {
      await db.customerSignal.create({
        data: {
          workspaceId,
          customerId,
          signalType: type as any,
          signalCategory: 'behavior',
          title,
          description,
          status: 'open',
          priority: 'medium'
        }
      })
    }
  }

  private static async resolveSignal(workspaceId: string, customerId: string, code: string) {
    // Map signal codes to their title patterns for lookup
    const codeTitleMap: Record<string, string> = {
      churn_risk: "High Churn Risk",
      milestone_approaching: "10th Visit Approaching",
      frequent_visitor: "High Frequency Visitor",
    }

    const title = codeTitleMap[code]
    if (!title) return

    await db.customerSignal.updateMany({
      where: {
        workspaceId,
        customerId,
        status: "open",
        title,
      },
      data: {
        status: "dismissed",
        resolvedAt: new Date(),
      }
    })
  }
}
