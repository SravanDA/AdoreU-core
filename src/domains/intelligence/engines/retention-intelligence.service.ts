// AdoreU — Retention Intelligence Service
// Purpose: Answer "How are my customer relationships?" with real data.
// Sources: Customer, Visit, Appointment, CustomerMembership, CustomerPackage
// Optimized to prevent memory bloat on large datasets using relation counts.

import { db } from "@/lib/db"
import type {
  RetentionIntelligence,
  CustomerSegmentDistribution,
  CustomerHealthState,
  AtRiskCustomer,
} from "../types/business.types"

// ─── Helpers ────────────────────────────────────────────────────

function daysAgo(n: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(0, 0, 0, 0)
  return d
}

function daysSince(date: Date | null | undefined): number {
  if (!date) return 999
  return Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24))
}

// Map Prisma RelationshipHealth to our enriched CustomerHealthState
function mapToHealthState(
  prismaState: string,
  customer: {
    totalVisits: number
    lifetimeValue: unknown
    referralCount: number
    hasActiveMembership: boolean
  }
): CustomerHealthState {
  // Champion detection: 3 of 4 criteria (Optimized)
  if (prismaState === "healthy" || prismaState === "active") {
    let championScore = 0

    // 1. Visit consistency: 6+ visits
    if (customer.totalVisits >= 6) championScore++

    // 2. Top LTV (using >5000 as a proxy)
    if (Number(customer.lifetimeValue) > 5000) championScore++

    // 3. Active membership
    if (customer.hasActiveMembership) championScore++

    // 4. Has referred customers
    if (customer.referralCount > 0) championScore++

    if (championScore >= 3) return "champion"
  }

  // Standard mapping
  switch (prismaState) {
    case "healthy": return "healthy"
    case "active": return customer.totalVisits <= 1 ? "new" : "active"
    case "at_risk": return "at_risk"
    case "overdue": return "overdue"
    case "lost": return "lost"
    default: return "active"
  }
}

// ─── Retention Intelligence Service ─────────────────────────────

export const retentionIntelligenceService = {

  async getRetentionIntelligence(workspaceId: string): Promise<RetentionIntelligence> {
    const now = new Date()

    // ─── Fetch Data (Optimized) ──────────────────────────────────

    const [
      allActiveCustomers,
      recentVisitors,
      completedApptsCount,
      apptsWithFutureBookingCount,
      newCustomersThisMonth,
      newCustomersLastMonth,
      atRiskPrevMonth,
      topAtRiskRaw,
    ] = await Promise.all([
      // Lightweight customer fetch (only _counts for relations)
      db.customer.findMany({
        where: { workspaceId, status: "active" },
        select: {
          id: true,
          lifetimeValue: true,
          totalVisits: true,
          relationshipHealth: true,
          _count: {
            select: {
              referrals: true,
              ownedEntitlements: { where: { status: "active" } },
            }
          }
        },
      }),
      // Customers who visited in last 90 days
      db.customer.count({
        where: { workspaceId, status: "active", lastVisitDate: { gte: daysAgo(90) } },
      }),
      // Completed appointments count
      db.appointment.count({
        where: { workspaceId, status: "completed", startsAt: { gte: daysAgo(30) } },
      }),
      // Completed appointments that have a FUTURE appointment for same customer
      db.appointment.count({
        where: {
          workspaceId,
          status: "completed",
          startsAt: { gte: daysAgo(30) },
          customer: { appointments: { some: { startsAt: { gt: now }, status: { notIn: ["cancelled", "no_show"] } } } },
        },
      }),
      // New customers this month
      db.customer.count({
        where: { workspaceId, createdAt: { gte: daysAgo(30) } },
      }),
      // New customers previous month
      db.customer.count({
        where: { workspaceId, createdAt: { gte: daysAgo(60), lt: daysAgo(30) } },
      }),
      // At-risk count previous month (for churn velocity)
      db.customer.count({
        where: {
          workspaceId,
          status: "active",
          relationshipHealth: { in: ["at_risk", "overdue"] },
          updatedAt: { gte: daysAgo(60), lt: daysAgo(30) },
        },
      }),
      // Direct Top 5 at risk query
      db.customer.findMany({
        where: { workspaceId, relationshipHealth: { in: ["at_risk", "overdue"] }, status: "active" },
        take: 5,
        orderBy: { lifetimeValue: 'desc' },
        select: {
          id: true,
          fullName: true,
          phone: true,
          isVip: true,
          lifetimeValue: true,
          totalVisits: true,
          lastVisitDate: true,
          relationshipHealth: true,
          createdAt: true
        }
      })
    ])

    // ─── Retention Rate ──────────────────────────────────────────

    const totalActive = allActiveCustomers.length
    const retentionRate = totalActive > 0 ? Math.round((recentVisitors / totalActive) * 100) : 0

    const retentionTrend: RetentionIntelligence["retentionTrend"] =
      retentionRate >= 70 ? "stable" : retentionRate >= 50 ? "stable" : "declining"

    // ─── Rebooking Rate ──────────────────────────────────────────

    const rebookingRate = completedApptsCount > 0 ? Math.round((apptsWithFutureBookingCount / completedApptsCount) * 100) : 0

    // ─── Customer Segments ───────────────────────────────────────

    const segmentCounts = new Map<CustomerHealthState, { count: number; revenueAtRisk: number }>()
    const states: CustomerHealthState[] = ["champion", "healthy", "active", "new", "at_risk", "overdue", "lost"]
    for (const s of states) {
      segmentCounts.set(s, { count: 0, revenueAtRisk: 0 })
    }

    for (const customer of allActiveCustomers) {
      const state = mapToHealthState(customer.relationshipHealth, {
        totalVisits: customer.totalVisits,
        lifetimeValue: customer.lifetimeValue,
        referralCount: customer._count.referrals,
        hasActiveMembership: customer._count.ownedEntitlements > 0,
      })

      const segment = segmentCounts.get(state)!
      segment.count++

      if (state === "at_risk" || state === "overdue" || state === "lost") {
        const ltv = Number(customer.lifetimeValue || 0)
        const annualEstimate = customer.totalVisits > 0 ? (ltv / Math.max(customer.totalVisits, 1)) * 12 : 0
        segment.revenueAtRisk += annualEstimate
      }
    }

    const segments: CustomerSegmentDistribution[] = states.map((state) => {
      const data = segmentCounts.get(state)!
      return {
        state,
        count: data.count,
        percentage: totalActive > 0 ? Math.round((data.count / totalActive) * 100) : 0,
        revenueAtRisk: Math.round(data.revenueAtRisk),
      }
    })

    // ─── Top At Risk Formatting ──────────────────────────────────

    const topAtRiskCustomers: AtRiskCustomer[] = topAtRiskRaw.map(c => {
      const ltv = Number(c.lifetimeValue || 0)
      const annualEstimate = c.totalVisits > 0 ? (ltv / Math.max(c.totalVisits, 1)) * 12 : 0
      const expectedRhythmDays = c.totalVisits > 1
        ? Math.round((new Date().getTime() - new Date(c.createdAt).getTime()) / 86400000 / (c.totalVisits - 1))
        : 30
      
      return {
        id: c.id,
        name: c.fullName,
        phone: c.phone,
        isVip: c.isVip,
        lifetimeValue: ltv,
        lastVisitDaysAgo: daysSince(c.lastVisitDate),
        expectedRhythmDays,
        riskLevel: c.relationshipHealth as "at_risk" | "overdue" | "lost",
        potentialAnnualValue: Math.round(annualEstimate),
      }
    })

    // ─── Segment Counts ──────────────────────────────────────────

    const championsCount = segmentCounts.get("champion")!.count
    const atRiskCount = segmentCounts.get("at_risk")!.count
    const overdueCount = segmentCounts.get("overdue")!.count
    const lostCount = segmentCounts.get("lost")!.count

    // ─── Churn Velocity ──────────────────────────────────────────

    const currentAtRiskOverdue = atRiskCount + overdueCount
    const churnVelocity = Math.round(currentAtRiskOverdue / 4) // Approx per week

    // ─── Recovered This Month ────────────────────────────────────
    
    // Find visits in the last 30 days
    const recentVisits = await db.visit.findMany({
      where: {
        workspaceId,
        visitDate: { gte: daysAgo(30) }
      },
      select: { customerId: true, visitDate: true }
    })
    
    // For those customers, get their previous visit (before 30 days ago)
    const recentCustomerIds = Array.from(new Set(recentVisits.filter(v => v.customerId).map(v => v.customerId!)))
    const previousVisits = await db.visit.findMany({
      where: {
        workspaceId,
        customerId: { in: recentCustomerIds },
        visitDate: { lt: daysAgo(30) }
      },
      orderBy: { visitDate: "desc" },
      select: { customerId: true, visitDate: true }
    })
    
    const prevVisitMap = new Map<string, Date>()
    for (const pv of previousVisits) {
      if (!prevVisitMap.has(pv.customerId!)) {
        prevVisitMap.set(pv.customerId!, pv.visitDate)
      }
    }
    
    let recoveredThisMonth = 0
    for (const cid of recentCustomerIds) {
      const prevDate = prevVisitMap.get(cid)
      if (prevDate) {
        const earliestRecent = recentVisits.filter(v => v.customerId === cid).sort((a,b) => a.visitDate.getTime() - b.visitDate.getTime())[0]
        const gapDays = Math.floor((earliestRecent.visitDate.getTime() - prevDate.getTime()) / 86400000)
        // If gap was > 60 days (at_risk threshold typically), they were recovered
        if (gapDays >= 60) {
          recoveredThisMonth++
        }
      }
    }

    return {
      retentionRate,
      retentionTrend,
      rebookingRate,
      segments,
      championsCount,
      atRiskCount,
      overdueCount,
      lostCount,
      recoveredThisMonth,
      churnVelocity,
      topAtRiskCustomers,
    }
  },
}
