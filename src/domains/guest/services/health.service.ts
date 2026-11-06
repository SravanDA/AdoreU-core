import { formatCurrencyServer } from "@/lib/currency.server"
import { db } from "@/lib/db"
import { EventTypes } from "@/lib/events"
import { InboxItemType } from "@prisma/client"
import { inboxService } from "@/platform/notifications/services/inbox.service"
import { healthScoringService } from "./health-scoring.service"
import { customerRepository } from "../repositories/customer.repository"

export const healthService = {
  /**
   * Processes a finalized invoice to accurately update the Customer's Lifetime Value and Visit Count.
   */
  async processFinalizedInvoice(workspaceId: string, customerId: string, totalAmount: number) {
    try {
      const customer = await customerRepository.findById(workspaceId, customerId)
      const newTotal = customer.totalVisits + 1
      const newLtv = Number(customer.lifetimeValue) + totalAmount

      // Update true stats
      await customerRepository.updateStats(workspaceId, customerId, {
        lastVisitDate: new Date(),
        totalVisits: newTotal,
        lifetimeValue: newLtv,
      })

      // Run health evaluation
      await healthScoringService.evaluateCustomer(workspaceId, customerId)
      
      // Also update the overallHealthScore
      await this.updateHealthScoreFromEvent(workspaceId, customerId, EventTypes.INVOICE_FINALIZED, { totalAmount })
    } catch (error) {
      console.error("[HealthService] Failed to process finalized invoice for stats:", error)
    }
  },

  /**
   * Translates a single domain event into a health score delta.
   */
  async updateHealthScoreFromEvent(workspaceId: string, customerId: string, eventType: string, payload: any) {
    let delta = 0

    switch (eventType) {
      case EventTypes.APPOINTMENT_COMPLETED:
        delta = 5
        break
      case EventTypes.APPOINTMENT_NO_SHOW:
      case EventTypes.APPOINTMENT_CANCELLED: // Assuming late cancellation logic would be handled before passing here
        delta = -20
        break
      case EventTypes.INVOICE_FINALIZED: // Equivalent to paid
        const amount = payload.totalAmount || 0
        delta = Math.floor(amount / 1000) // +1 point for every ₹1000 spent
        break
      case EventTypes.FEEDBACK_SUBMITTED:
        if (payload.sentiment === "positive") delta = 10
        if (payload.sentiment === "negative") delta = -30
        break
    }

    if (delta !== 0) {
      await this.applyHealthDelta(workspaceId, customerId, delta)
    }
  },

  /**
   * Applies a delta to the overallHealthScore and triggers recovery if it drops too low.
   */
  async applyHealthDelta(workspaceId: string, customerId: string, delta: number) {
    const lifecycle = await db.customerLifecycle.findUnique({
      where: { customerId }
    })

    if (!lifecycle) return

    const newScore = Math.max(0, Math.min(100, lifecycle.overallHealthScore + delta))
    let newTrend = lifecycle.healthTrend
    
    if (newScore > lifecycle.overallHealthScore + 5) newTrend = "improving"
    else if (newScore < lifecycle.overallHealthScore - 5) newTrend = "declining"

    await db.customerLifecycle.update({
      where: { id: lifecycle.id },
      data: {
        overallHealthScore: newScore,
        healthTrend: newTrend
      }
    })

    // Recovery Workflow Integration
    if (newScore < 40 && newTrend === "declining") {
      await this.triggerRecoveryWorkflow(workspaceId, customerId, newScore)
    }
  },

  /**
   * Creates an InboxItem for the management team to recover a churning customer.
   */
  async triggerRecoveryWorkflow(workspaceId: string, customerId: string, currentScore: number) {
    const customer = await db.customer.findUnique({ where: { id: customerId } })
    if (!customer) return

    // Prevent duplicate active recovery tasks
    const existingActiveTasks = await db.inboxItem.count({
      where: {
        workspaceId,
        type: InboxItemType.recovery,
        status: { in: ["open", "claimed"] },
        contextPayload: {
          path: ["customerId"],
          equals: customerId
        }
      }
    })

    if (existingActiveTasks > 0) return

    await inboxService.createItem(workspaceId, {
      type: InboxItemType.recovery,
      title: `Churn Risk Recovery: ${customer.fullName}`,
      contextPayload: {
        customerId,
        reason: `Customer health score has dropped critically low (${currentScore}/100). Immediate outreach required.`,
        healthScore: currentScore
      },
      queue: "management"
    }, "system")
  }
}
