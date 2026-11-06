import { db } from "@/lib/db"
import { JourneyHealthState, InboxItemType } from "@prisma/client"
import { inboxService } from "@/platform/notifications/services/inbox.service"

export const journeyHealthService = {
  /**
   * Recalculates the health score based on adherence, engagement, and delays.
   */
  async recalculateJourneyHealth(workspaceId: string, journeyId: string) {
    const journey = await db.customerJourney.findUnique({
      where: { id: journeyId },
      include: { steps: true, customer: true }
    })

    if (!journey || journey.status !== "active") return

    let score = 100
    const factors: any = {
      adherence: 0,
      delays: 0,
      engagement: 0
    }

    const today = new Date()

    // 1. Calculate Delays
    for (const step of journey.steps) {
      if (!step.completedAt && step.targetDate < today) {
        const daysDelayed = Math.floor((today.getTime() - step.targetDate.getTime()) / (1000 * 60 * 60 * 24))
        const penalty = daysDelayed * 2
        score -= penalty
        factors.delays -= penalty
      }
    }

    // 2. Determine Health State
    score = Math.max(0, Math.min(100, score))
    let state: JourneyHealthState = JourneyHealthState.healthy

    if (score < 40) state = JourneyHealthState.critical
    else if (score < 60) state = JourneyHealthState.at_risk
    else if (score < 80) state = JourneyHealthState.watch

    // 3. Update Journey
    await db.customerJourney.update({
      where: { id: journeyId },
      data: {
        healthScore: score,
        healthState: state,
        healthFactors: factors as any
      }
    })

    // 4. Recovery Loop Integration
    if (state === JourneyHealthState.critical) {
      await this.triggerJourneyRecovery(workspaceId, journey)
    }
  },

  /**
   * Triggers a recovery task in the Inbox if rules permit.
   */
  async triggerJourneyRecovery(workspaceId: string, journey: any) {
    // Cooldown check (7 days)
    if (journey.lastRecoveryAttemptAt) {
      const daysSinceAttempt = (new Date().getTime() - journey.lastRecoveryAttemptAt.getTime()) / (1000 * 60 * 60 * 24)
      if (daysSinceAttempt < 7) return // Cooldown active
    }

    // Max attempts check (3)
    if (journey.recoveryAttempts >= 3) {
      // Escalate silently instead of creating more inbox noise
      // A manager report would catch these "abandoned" journeys
      return
    }

    // Create Inbox Task
    await inboxService.createItem(workspaceId, {
      type: InboxItemType.recovery,
      title: `Journey Risk: ${journey.name} for ${journey.customer.fullName}`,
      contextPayload: {
        journeyId: journey.id,
        customerId: journey.customerId,
        reason: "Journey health is critical. Target dates have been severely breached.",
        score: journey.healthScore
      },
      queue: "management"
    }, "system")

    // Update Journey Recovery Tracking
    await db.customerJourney.update({
      where: { id: journey.id },
      data: {
        recoveryAttempts: { increment: 1 },
        lastRecoveryAttemptAt: new Date()
      }
    })
  }
}
