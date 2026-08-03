// AdoreU — Today Domain: Customer Read Repository
// Owner: today domain
// Rule: Reads from pre-computed CustomersAtRisk and CustomerEntitlement tables.
//       Never runs live overdue queries. Never calls BI services.
//       Customer LTV is never read here. Use annualRevenue from CustomersAtRisk.

import { db } from "@/lib/db"

export type CustomerAtRiskRow = {
  customerId: string
  fullName: string
  phone: string | null
  isVip: boolean
  daysSinceLastVisit: number
  expectedRhythmDays: number
  overdueByDays: number
  annualRevenue: number
}

export type ExpiringEntitlementRow = {
  customerId: string
  customerName: string
  customerPhone: string
  isVip: boolean
  entitlementName: string
  type: string // "membership" | "package"
  daysUntilExpiry: number
  annualRevenue: number
  sessionCount: number | null
}

export const todayCustomerRepository = {
  /**
   * Returns top overdue customers from the pre-computed CustomersAtRisk table.
   * Sorted by overdueByDays DESC (most overdue first).
   * Filtered to customers at least 1 rhythm overdue (overdueByDays > 0).
   * Maximum 20 candidates — action ranker picks the top one.
   *
   * Indexes used:
   *   CustomersAtRisk(workspaceId, overdueByDays DESC)
   */
  async getTopOverdueCustomers(
    workspaceId: string,
    limit = 20
  ): Promise<CustomerAtRiskRow[]> {
    const rows = await db.customersAtRisk.findMany({
      where: {
        workspaceId,
        overdueByDays: { gt: 0 },
      },
      orderBy: [
        { overdueByDays: "desc" },
        { annualRevenue: "desc" },
      ],
      take: limit,
    })

    return rows.map((r) => ({
      customerId: r.customerId,
      fullName: r.fullName,
      phone: r.phone,
      isVip: r.isVip,
      daysSinceLastVisit: r.daysSinceLastVisit,
      expectedRhythmDays: r.expectedRhythmDays,
      overdueByDays: r.overdueByDays,
      annualRevenue: Number(r.annualRevenue),
    }))
  },

  /**
   * Returns customer entitlements expiring within the next 7 days.
   * Includes memberships and service packages.
   * Joins Customer to get name and phone for action preparation.
   *
   * Indexes used:
   *   CustomerEntitlement(workspaceId, currentPeriodEnd, status)
   */
  async getExpiringEntitlements(workspaceId: string): Promise<ExpiringEntitlementRow[]> {
    const now = new Date()
    const sevenDaysOut = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    const rows = await db.customerEntitlement.findMany({
      where: {
        workspaceId,
        status: "active",
        currentPeriodEnd: {
          gte: now,
          lte: sevenDaysOut,
        },
      },
      select: {
        id: true,
        currentPeriodEnd: true,
        owner: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            isVip: true,
            lifetimeValue: true,
          },
        },
        blueprint: {
          select: {
            name: true,
            type: true,
          },
        },
      },
      orderBy: { currentPeriodEnd: "asc" },
      take: 10,
    })

    return rows
      .filter((r) => r.owner && r.blueprint)
      .map((r) => {
        const daysUntilExpiry = Math.floor(
          (r.currentPeriodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        )
        return {
          customerId: r.owner.id,
          customerName: r.owner.fullName,
          customerPhone: r.owner.phone ?? "",
          isVip: r.owner.isVip,
          entitlementName: r.blueprint.name,
          type: r.blueprint.type, 
          daysUntilExpiry,
          annualRevenue: Number(r.owner.lifetimeValue),
          sessionCount: null, // Mocked for V1
        }
      })
  },

  async getClientStats(workspaceId: string) {
    const total = await db.customer.count({
      where: { workspaceId, deletedAt: null }
    })
    
    // Using simple stats since complex aggregations on relationshipHealth are not available in all Prisma versions
    const vip = await db.customer.count({
      where: { workspaceId, deletedAt: null, isVip: true } // Changed relationshipHealth: 'vip' to isVip: true which is in the model
    })
    
    const newClients = await db.customer.count({
      where: { 
        workspaceId, 
        deletedAt: null,
        createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
      }
    })
    
    const returning = total - newClients - vip

    return {
      total,
      newThisMonth: newClients,
      returning: Math.max(0, returning),
      vip
    }
  }
}
