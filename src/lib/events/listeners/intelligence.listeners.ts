import { logger } from "@/lib/logger"
import { eventBus } from "../../events"
import { db } from "@/lib/db"
import { BusinessDecisionStatus } from "@prisma/client"

export function registerIntelligenceListeners() {
  // Whenever an appointment is booked, we check if it satisfies any pending decisions
  eventBus.on("appointment.booked", async (event: any) => {
    try {
      const payload = event.payload || event
      const customerId = payload.customerId || event.entityId
      const workspaceId = event.workspaceId
      
      if (!customerId || !workspaceId) return

      // Find pending decisions that are waiting for an appointment.booked event for this customer
      const pendingDecisions = await db.businessDecisionRecord.findMany({
        where: {
          workspaceId: workspaceId,
          status: BusinessDecisionStatus.waiting_for_outcome
        }
      })

      for (const decision of pendingDecisions) {
        if (!decision.successCriteria) continue
        const criteria = decision.successCriteria as any
        
        if (criteria.eventType === "appointment.booked" && criteria.targetId === customerId) {
          // Condition met! Mark decision as successful
          await db.businessDecisionRecord.update({
            where: { id: decision.id },
            data: {
              status: BusinessDecisionStatus.completed,
              completedAt: new Date()
            }
          })
          
          logger.info(`[Intelligence] Decision ${decision.id} marked successful via appointment.booked`)
        }
      }
    } catch (e) {
      console.error("[Intelligence Listener Error]", e)
    }
  })
}
