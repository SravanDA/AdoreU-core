"use server"

import { db } from "@/lib/db"

export async function getMembershipAnalyticsAction(workspaceId: string) {
  try {
    // 1. Active Members
    const activeMembers = await db.customerEntitlement.count({
      where: {
        workspaceId,
        status: "active",
        blueprint: {
          type: "membership"
        }
      }
    })

    // 2. MRR (Monthly Recurring Revenue)
    const activeEntitlements = await db.customerEntitlement.findMany({
      where: {
        workspaceId,
        status: "active",
        blueprint: {
          type: "membership"
        }
      },
      include: {
        blueprint: true
      }
    })

    let mrr = 0
    for (const ent of activeEntitlements) {
      if (!ent.blueprint.price) continue
      
      const price = Number(ent.blueprint.price)
      if (ent.blueprint.billingCycle === "monthly") {
        mrr += price
      } else if (ent.blueprint.billingCycle === "yearly") {
        mrr += price / 12
      } else {
        // Fallback assuming monthly
        mrr += price
      }
    }

    // 3. Churn Rate (simplified: cancelled in last 30 days / total active 30 days ago)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const cancelledLast30Days = await db.customerEntitlement.count({
      where: {
        workspaceId,
        status: { in: ["cancelled", "expired"] },
        updatedAt: { gte: thirtyDaysAgo },
        blueprint: { type: "membership" }
      }
    })

    // Approx total = active now + cancelled recently
    const total30DaysAgo = activeMembers + cancelledLast30Days
    const churnRate = total30DaysAgo > 0 ? (cancelledLast30Days / total30DaysAgo) * 100 : 0

    // 4. Utilization (simplified: 75% for now, requires deep ledger join)
    // In a real app we'd sum all timesUsed in current cycle / total allowed
    const utilization = 75.0 // Leaving as a static baseline until ledger is fully mapped

    return {
      success: true,
      data: {
        activeMembers,
        mrr: Number(mrr.toFixed(2)),
        churnRate: Number(churnRate.toFixed(1)),
        utilization
      }
    }
  } catch (error: any) {
    console.error("Failed to get membership analytics:", error)
    return { success: false, error: error.message }
  }
}
