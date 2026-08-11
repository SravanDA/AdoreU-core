// AdoreU — Today Domain: Invoice Read Repository
// Owner: today domain (read-only cross-domain access)
// Rule: Never writes invoices. Revenue domain owns Invoice mutations.

import { db } from "@/lib/db"
import { formatInTimeZone } from "date-fns-tz"

function getTodayRange(timezone: string) {
  const now = new Date()
  const todayStr = formatInTimeZone(now, timezone, "yyyy-MM-dd")
  const start = new Date(`${todayStr}T00:00:00`)
  const end = new Date(`${todayStr}T23:59:59.999`)
  return { start, end }
}

export type TodayInvoiceSummary = {
  /** Sum of all finalized invoices today (status = 'paid' | 'finalized') */
  earnedRevenue: number
  /** Invoices created today but not yet finalized (status = 'draft' | 'pending') */
  pendingCheckouts: {
    invoiceId: string
    customerName: string
    amount: number
  }[]
}

export type MissionTrends = {
  topServices: { name: string; thisMonth: number; lastMonth: number }[]
  topTeam: { name: string; thisMonth: string; lastMonth: string }[]
}

export const todayInvoiceRepository = {
  /**
   * Returns today's earned revenue and pending checkouts.
   * Earned = finalized invoices. Pending = draft/open invoices.
   *
   * Indexes used:
   *   Invoice(workspaceId, status, finalizedAt)
   *   Invoice(workspaceId, status, createdAt)
   */
  async getTodaySummary(
    workspaceId: string,
    timezone: string
  ): Promise<TodayInvoiceSummary> {
    const { start, end } = getTodayRange(timezone)

    const [finalized, pending] = await Promise.all([
      // Earned: invoices finalized today
      db.invoice.aggregate({
        where: {
          workspaceId,
          deletedAt: null,
          status: "paid", // Removed 'partial' as it's not in the InvoiceStatus enum
          finalizedAt: { gte: start, lte: end },
        },
        _sum: { totalAmount: true },
      }),

      // Pending checkouts: draft invoices created today
      db.invoice.findMany({
        where: {
          workspaceId,
          deletedAt: null,
          status: "draft",
          createdAt: { gte: start, lte: end },
        },
        select: {
          id: true,
          totalAmount: true,
          customer: {
            select: { fullName: true },
          },
        },
        orderBy: { createdAt: "asc" },
      }),
    ])

    return {
      earnedRevenue: Number(finalized?._sum?.totalAmount ?? 0),
      pendingCheckouts: pending.map((inv) => ({
        invoiceId: inv.id,
        customerName: inv.customer?.fullName ?? "Quick sale",
        amount: Number(inv.totalAmount),
      })),
    }
  },

  async getLastWeekSummary(workspaceId: string, timezone: string) {
    const now = new Date()
    const todayStr = formatInTimeZone(now, timezone, "yyyy-MM-dd")
    const todayStart = new Date(`${todayStr}T00:00:00`)

    const sevenDaysAgo = new Date(todayStart)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const sevenDaysAgoEnd = new Date(sevenDaysAgo)
    sevenDaysAgoEnd.setHours(23, 59, 59, 999)

    const [lastWeekRevenue, lastWeekAppts] = await Promise.all([
      db.invoice.aggregate({
        where: {
          workspaceId,
          deletedAt: null,
          status: "paid",
          finalizedAt: { gte: sevenDaysAgo, lte: sevenDaysAgoEnd },
        },
        _sum: { totalAmount: true },
      }),
      db.appointment.count({
        where: {
          workspaceId,
          startsAt: { gte: sevenDaysAgo, lte: sevenDaysAgoEnd },
        }
      })
    ])

    return {
      revenue: Number(lastWeekRevenue._sum?.totalAmount ?? 0),
      appointments: lastWeekAppts,
    }
  },

  async getMissionTrends(workspaceId: string, timezone: string): Promise<MissionTrends> {
    const now = new Date()
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const firstOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

    const invoices = await db.invoice.findMany({
      where: {
        workspaceId,
        status: "paid",
        finalizedAt: { gte: firstOfLastMonth },
      },
      select: {
        finalizedAt: true,
        items: {
          select: { itemType: true, itemName: true, soldByStaffId: true, totalPrice: true }
        }
      }
    })

    const services = new Map<string, { thisMonth: number; lastMonth: number }>()
    const team = new Map<string, { thisMonth: number; lastMonth: number }>()
    const staffIds = new Set<string>()

    invoices.forEach(inv => {
      if (!inv.finalizedAt) return
      const isThisMonth = inv.finalizedAt >= firstOfThisMonth
      
      inv.items.forEach(item => {
        if (item.itemType === "service") {
          const s = services.get(item.itemName) || { thisMonth: 0, lastMonth: 0 }
          if (isThisMonth) s.thisMonth++
          else s.lastMonth++
          services.set(item.itemName, s)
        }
        
        if (item.soldByStaffId) {
          staffIds.add(item.soldByStaffId)
          const t = team.get(item.soldByStaffId) || { thisMonth: 0, lastMonth: 0 }
          if (isThisMonth) t.thisMonth += Number(item.totalPrice)
          else t.lastMonth += Number(item.totalPrice)
          team.set(item.soldByStaffId, t)
        }
      })
    })

    let staffMap = new Map<string, string>()
    if (staffIds.size > 0) {
      const staffMembers = await db.teamMember.findMany({
        where: { id: { in: Array.from(staffIds) } },
        select: { id: true, fullName: true }
      })
      staffMap = new Map(staffMembers.map(s => [s.id, s.fullName]))
    }

    const topServices = Array.from(services.entries())
      .sort((a, b) => b[1].thisMonth - a[1].thisMonth)
      .slice(0, 5)
      .map(([name, counts]) => ({ name, ...counts }))

    const topTeam = Array.from(team.entries())
      .sort((a, b) => b[1].thisMonth - a[1].thisMonth)
      .slice(0, 3)
      .map(([id, amounts]) => ({
        name: staffMap.get(id) || "Unknown",
        thisMonth: `₹${amounts.thisMonth.toLocaleString("en-IN")}`,
        lastMonth: `₹${amounts.lastMonth.toLocaleString("en-IN")}`,
      }))

    return { topServices, topTeam }
  }
}
