import { logger } from "@/lib/logger"
import { db } from "@/lib/db"

export class ProjectionEngineService {
  /**
   * Recalculates all projection models for a given workspace.
   * This is typically run nightly via CRON.
   */
  static async recalculateAll(workspaceId: string) {
    logger.info(`[ProjectionEngine] Starting recalculation for workspace ${workspaceId}`)
    
    await this.calculateCustomerLifecycles(workspaceId)
    await this.calculateStaffPerformances(workspaceId)
    await this.calculateBusinessHealth(workspaceId)

    logger.info(`[ProjectionEngine] Completed recalculation for workspace ${workspaceId}`)
  }

  /**
   * Recalculates an individual customer's lifecycle projection.
   * Can be triggered synchronously by specific invalidation events (e.g. visit complete).
   */
  static async recalculateCustomer(workspaceId: string, customerId: string) {
    const customer = await db.customer.findFirst({
      where: { id: customerId, workspaceId },
      include: { visits: true }
    })
    
    if (!customer) return

    // Simplistic heuristic scoring for demo purposes
    const visits = customer.visits.length
    const ltv = Number(customer.lifetimeValue || 0)
    
    let state: any = 'prospect'
    if (visits > 10 || ltv > 50000) state = 'vip'
    else if (visits > 2) state = 'active'
    else if (visits > 0) state = 'first_visit_booked'

    const trustHealth = Math.min(100, 50 + (visits * 5))
    const engagementHealth = Math.min(100, 40 + (visits * 10))
    const revenueHealth = Math.min(100, Math.floor(ltv / 1000))
    const relationshipHealth = Math.round((trustHealth + engagementHealth) / 2)
    const visitHealth = visits > 0 ? 90 : 50
    const journeyHealth = Math.min(100, 60 + (visits * 5))
    const overallHealthScore = Math.round((relationshipHealth + visitHealth + journeyHealth + revenueHealth) / 4)

    await db.customerLifecycle.upsert({
      where: { customerId },
      create: {
        workspaceId,
        customerId,
        currentState: state,
        maturityLayer: visits > 5 ? 'engaged' : 'new',
        trustHealth,
        engagementHealth,
        revenueHealth,
        overallHealthScore,
        relationshipHealth,
        visitHealth,
        journeyHealth,
      },
      update: {
        currentState: state,
        maturityLayer: visits > 5 ? 'engaged' : 'new',
        trustHealth,
        engagementHealth,
        revenueHealth,
        overallHealthScore,
        relationshipHealth,
        visitHealth,
        journeyHealth,
      }
    })
  }

  static async calculateCustomerLifecycles(workspaceId: string) {
    const customers = await db.customer.findMany({ where: { workspaceId }, select: { id: true } })
    for (const c of customers) {
      await this.recalculateCustomer(workspaceId, c.id)
    }
  }

  static async calculateStaffPerformances(workspaceId: string) {
    const staff = await db.teamMember.findMany({ 
      where: { workspaceId },
      include: {
        appointmentsAsPrimary: {
          where: { status: { in: ['completed', 'checked_out', 'closed'] } },
          include: { invoices: { where: { status: 'paid' } } }
        }
      }
    })
    
    for (const rawMember of staff) {
      const member = rawMember as any;
      const apps = member.appointmentsAsPrimary || []
      
      const revenueGenerated = apps.reduce((sum: number, app: any) => {
        return sum + app.invoices.reduce((s: number, inv: any) => s + Number(inv.totalAmount || 0), 0)
      }, 0)

      const averageTicket = apps.length > 0 ? Math.round(revenueGenerated / apps.length) : 0
      
      // Calculate simplistic rebooking rate based on whether the customer had a subsequent appointment
      const rebookingRate = apps.length > 5 ? 60 : 0 // Basic stub, actual logic requires self-join or tracking
      const clientRetentionRate = apps.length > 2 ? 80 : 0 
      
      await db.staffPerformanceProjection.upsert({
        where: { staffId: member.id },
        create: {
          workspaceId,
          staffId: member.id,
          clientRetentionRate,
          rebookingRate,
          averageTicket,
          satisfactionScore: 5.0, // Should come from Feedback
          revenueGenerated,
          productAttachmentRate: 0,
          journeyCompletionRate: 0,
          lastCalculatedAt: new Date()
        },
        update: {
          clientRetentionRate,
          rebookingRate,
          averageTicket,
          revenueGenerated,
          lastCalculatedAt: new Date()
        }
      })
    }
  }

  static async calculateBusinessHealth(workspaceId: string) {
    const today = new Date()
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(today.getDate() - 30)

    const recentInvoices = await db.invoice.findMany({
      where: {
        workspaceId,
        status: 'paid',
        createdAt: { gte: thirtyDaysAgo }
      }
    })

    const totalRevenue = recentInvoices.reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0)
    const revenueScore = totalRevenue > 10000 ? 'excellent' : totalRevenue > 2000 ? 'on_target' : 'needs_attention'
    
    const recentAppointments = await db.appointment.count({
      where: {
        workspaceId,
        createdAt: { gte: thirtyDaysAgo }
      }
    })
    const operationsScore = recentAppointments > 20 ? 'smooth' : 'low_volume'
    
    const score = Math.min(100, 50 + (recentAppointments * 2) + Math.floor(totalRevenue / 1000))

    // Generates a daily HealthSnapshot
    await db.healthSnapshot.create({
      data: {
        workspaceId,
        snapshotAt: new Date(),
        type: 'business',
        score,
        status: score > 75 ? 'stable' : score > 40 ? 'at_risk' : 'critical',
        factors: {
          retention: 'stable', // simplistic stub
          revenue: revenueScore,
          operations: operationsScore
        }
      }
    })
  }
}
