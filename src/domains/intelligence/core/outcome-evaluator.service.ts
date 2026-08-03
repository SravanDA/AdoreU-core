import { logger } from "@/lib/logger"
// AdoreU — Outcome Evaluator Service
// Evaluates emitted domain events against active business decisions to determine if success criteria were met.

import { db } from "@/lib/db"
import { BusinessDecisionStatus } from "@prisma/client"
import type { BaseDomainEvent } from "@/lib/events"
import type { SuccessCriteria } from "../types/business.types"

export const outcomeEvaluatorService = {
  
  async evaluate(event: BaseDomainEvent) {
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
        
        // --- LEARNING LOOP (Phase 4 / Track B) ---
        // Create or update a BusinessMemory with structured pattern
        if (decision.sourceType) {
           const patternKey = `outcome_${decision.actionType}_${event.type}`;
           const patternPayload = {
             actionType: decision.actionType,
             outcomeEvent: event.type,
             targetId: criteria.targetId
           };

           const existingMemory = await db.businessMemory.findFirst({
             where: { 
               workspaceId: event.workspaceId,
               patternKey: patternKey
             }
           });

           if (existingMemory) {
             await db.businessMemory.update({
               where: { id: existingMemory.id },
               data: {
                 confidence: Math.min(100, existingMemory.confidence + 5), // Increase confidence
                 dataPoints: existingMemory.dataPoints + 1,
                 lastConfirmed: new Date()
               }
             });
           } else {
             await db.businessMemory.create({
               data: {
                 workspaceId: event.workspaceId,
                 category: decision.sourceType, // usually "recovery", "retention", etc.
                 pattern: `High success rate for ${decision.actionType}`,
                 patternKey: patternKey,
                 patternPayload: patternPayload as any,
                 memoryType: "outcome",
                 confidence: 50.0,
                 dataPoints: 1
               }
             });
           }
        }
        
        logger.info(`[Outcome Evaluator] Decision ${decision.id} completed via ${event.type}. Structured Memory updated.`)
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
