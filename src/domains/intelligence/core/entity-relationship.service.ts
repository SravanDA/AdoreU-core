// AdoreU — Entity Relationship Service
// Track B: Listens to domain events to write edges into the Knowledge Graph

import { db } from "@/lib/db"
import { eventBus, EventTypes, type BaseDomainEvent } from "@/lib/events"

export const entityRelationshipService = {
  
  /**
   * Initializes the event listeners that populate the Knowledge Graph.
   */
  init() {
    eventBus.on(EventTypes.APPOINTMENT_COMPLETED, async (event: BaseDomainEvent) => {
      const { workspaceId, payload } = event
      if (!payload.customerId || !payload.staffId) return

      // Edge 1: Customer -> Staff (served_by)
      await this.upsertEdge(
        workspaceId, 
        "customer", payload.customerId as string, 
        "staff", payload.staffId as string, 
        "served_by", 1.0
      )

      // Edge 2: Customer -> Service (received)
      if (payload.serviceId) {
        await this.upsertEdge(
          workspaceId, 
          "customer", payload.customerId as string, 
          "service", payload.serviceId as string, 
          "received", 1.0
        )
      }
    })

    // Additional listeners for invoice.finalized, product.sold, etc., would go here.
  },

  /**
   * Upserts a directional edge in the Knowledge Graph.
   * If the edge exists, its weight is increased, representing a stronger relationship.
   */
  async upsertEdge(
    workspaceId: string,
    fromType: string, fromId: string,
    toType: string, toId: string,
    relationshipType: string,
    weightDelta: number = 1.0
  ) {
    try {
      const existing = await db.entityRelationship.findUnique({
        where: {
          workspaceId_fromEntityId_toEntityId_relationshipType: {
            workspaceId,
            fromEntityId: fromId,
            toEntityId: toId,
            relationshipType
          }
        }
      })

      if (existing) {
        await db.entityRelationship.update({
          where: { id: existing.id },
          data: {
            weight: existing.weight + weightDelta,
            lastSeen: new Date()
          }
        })
      } else {
        await db.entityRelationship.create({
          data: {
            workspaceId,
            fromEntityType: fromType,
            fromEntityId: fromId,
            toEntityType: toType,
            toEntityId: toId,
            relationshipType,
            weight: weightDelta,
            lastSeen: new Date()
          }
        })
      }
    } catch (e) {
      console.error("[EntityRelationship] Failed to upsert edge:", e)
    }
  }
}
