"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { RelationshipHealth } from "@prisma/client"

export interface GalaxyClient {
  id: string
  fullName: string
  lifetimeValue: number
  totalVisits: number
  lastVisitDate: string | null
  relationshipHealth: string
  isVip: boolean
  networkIds: string[]
}

export async function getGalaxyClients(): Promise<GalaxyClient[]> {
  const session = await loadSession()
  if (!session) return []

  const clients = await db.customer.findMany({
    where: { workspaceId: session.workspace.id },
    select: {
      id: true,
      fullName: true,
      lifetimeValue: true,
      totalVisits: true,
      lastVisitDate: true,
      relationshipHealth: true,
      isVip: true,
      networkMemberships: {
        select: {
          networkId: true
        }
      }
    },
    take: 500, // Limit to 500 for the visualization to keep it performant
  })

  return clients.map((c) => ({
    id: c.id,
    fullName: c.fullName,
    lifetimeValue: Number(c.lifetimeValue) || 0,
    totalVisits: c.totalVisits,
    lastVisitDate: c.lastVisitDate ? c.lastVisitDate.toISOString() : null,
    relationshipHealth: c.relationshipHealth,
    isVip: c.isVip,
    networkIds: c.networkMemberships.map(nm => nm.networkId)
  }))
}
