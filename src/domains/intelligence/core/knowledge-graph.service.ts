// AdoreU — Knowledge Graph Service
// Track B: Provides graph traversal queries to the intelligence pipeline

import { db } from "@/lib/db"

export interface EntityContext {
  entityType: string
  entityId: string
  neighbors: {
    type: string
    id: string
    relationship: string
    weight: number
  }[]
}

export const knowledgeGraphService = {
  /**
   * Retrieves the 1-hop neighborhood for a specific entity.
   */
  async getEntityContext(workspaceId: string, entityType: string, entityId: string): Promise<EntityContext> {
    // Relationships where this entity is the source
    const outEdges = await db.entityRelationship.findMany({
      where: { workspaceId, fromEntityType: entityType, fromEntityId: entityId },
      orderBy: { weight: 'desc' },
      take: 10
    })

    // Relationships where this entity is the destination
    const inEdges = await db.entityRelationship.findMany({
      where: { workspaceId, toEntityType: entityType, toEntityId: entityId },
      orderBy: { weight: 'desc' },
      take: 10
    })

    const neighbors = [
      ...outEdges.map(e => ({ type: e.toEntityType, id: e.toEntityId, relationship: e.relationshipType, weight: e.weight })),
      ...inEdges.map(e => ({ type: e.fromEntityType, id: e.fromEntityId, relationship: `inverse_${e.relationshipType}`, weight: e.weight }))
    ]

    return {
      entityType,
      entityId,
      neighbors: neighbors.sort((a, b) => b.weight - a.weight)
    }
  },

  /**
   * 2-hop Traversal: "Find customers who were served by this staff member AND received this service."
   */
  async traverseRiskContext(workspaceId: string, staffId: string, serviceId: string): Promise<string[]> {
    // 1. Get all customers served by this staff
    const staffEdges = await db.entityRelationship.findMany({
      where: { workspaceId, fromEntityType: "customer", toEntityType: "staff", toEntityId: staffId, relationshipType: "served_by" }
    })
    
    // 2. Get all customers who received this service
    const serviceEdges = await db.entityRelationship.findMany({
      where: { workspaceId, fromEntityType: "customer", toEntityType: "service", toEntityId: serviceId, relationshipType: "received" }
    })

    const staffCustomerIds = new Set(staffEdges.map(e => e.fromEntityId))
    const intersection = serviceEdges
      .map(e => e.fromEntityId)
      .filter(id => staffCustomerIds.has(id))

    return intersection
  }
}
