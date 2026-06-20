// AdoreU — Outcome Evaluator Service
// Evaluates emitted domain events against active business decisions to determine if success criteria were met.

import { db } from "@/lib/db"
import { BusinessDecisionStatus } from "@prisma/client"
import type { DomainEvent } from "@/lib/events"
import type { SuccessCriteria } from "../types/business.types"

export const outcomeEvaluatorService = {
  
  async evaluate(event: DomainEvent) {
    try {
      // Find all decisions waiting for an outcome
      const pendingDecisions = await db.businessDecisionRecord.findMany({
        where: {
          workspaceId: event.workspaceId,
          status: BusinessDecisionStatus.waiting_for_outcome
        }
      })

      for (const decision of pendingDecisions) {
        if (!decision.successCriteria) continue
        
        const criteria = decision.successCriteria as unknown as SuccessCriteria
        
        // Match Event Type
        if (criteria.eventType !== event.type) continue

        // Match Target ID (e.g. specific customer)
        if (criteria.targetId) {
          if (event.payload.customerId !== criteria.targetId && event.payload.productId !== criteria.targetId) {
            continue // Not a match for the specific target
          }
        }

        // TODO: In a mature system, we would track "requiredCount".
        // For Phase 3, 1 event matching the criteria is considered success.
        
        // Mark as completed
        await db.businessDecisionRecord.update({
          where: { id: decision.id },
          data: {
            status: BusinessDecisionStatus.completed,
            completedAt: new Date()
          }
        })
        
        console.log(`[Outcome Evaluator] Decision ${decision.id} completed via ${event.type}`)
      }
    } catch (e) {
      console.error("[Outcome Evaluator] Error evaluating event", e)
    }
  }

}

import { eventBus, EventTypes } from "@/lib/events"

export function initOutcomeEvaluator() {
  // Subscribe to core events that typically satisfy success criteria
  const eventsToWatch = [
    EventTypes.APPOINTMENT_BOOKED,
    EventTypes.APPOINTMENT_COMPLETED,
    (EventTypes as any).CUSTOMER_REACTIVATED,
    (EventTypes as any).CAMPAIGN_LAUNCHED
  ]

  for (const eventType of eventsToWatch) {
    if (eventType) {
      eventBus.on(eventType, outcomeEvaluatorService.evaluate)
    }
  }
}
