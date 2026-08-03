// AdoreU — Today Domain: Workspace Config Read Repository
// Owner: today domain

import { db } from "@/lib/db"
import { cache } from "react"

export type TodayWorkspaceConfig = {
  id: string
  timezone: string
  businessType: string
  averageTicketValue: number
  totalLifetimeAppointments: number
  ageWeeks: number
}

export const todayWorkspaceRepository = {
  /**
   * Returns essential workspace configuration and operational counters.
   * Cached heavily as this rarely changes.
   *
   * Indexes used:
   *   Workspace(id)
   */
  getConfig: cache(async (workspaceId: string): Promise<TodayWorkspaceConfig> => {
    const ws = await db.workspace.findUnique({
      where: { id: workspaceId },
      select: {
        id: true,
        timezone: true,
        type: true,
        createdAt: true,
        // In a real implementation, averageTicketValue and totalAppointments 
        // would be stored in a WorkspaceStats table updated nightly.
        // For V1, we compute total appointments (fast enough for small DBs, 
        // but must be optimized for enterprise).
        _count: {
          select: { appointments: true }
        }
      }
    })

    if (!ws) throw new Error("Workspace not found")

    const ageWeeks = Math.floor(
      (Date.now() - ws.createdAt.getTime()) / (1000 * 60 * 60 * 24 * 7)
    )

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const invoiceStats = await db.invoice.aggregate({
      where: {
        workspaceId,
        status: "paid",
        finalizedAt: { gte: thirtyDaysAgo }
      },
      _avg: { totalAmount: true }
    })

    const realAverageTicketValue = Number(invoiceStats._avg?.totalAmount) || 1500

    return {
      id: ws.id,
      timezone: ws.timezone,
      businessType: ws.type,
      averageTicketValue: realAverageTicketValue,
      totalLifetimeAppointments: ws._count.appointments,
      ageWeeks,
    }
  })
}
