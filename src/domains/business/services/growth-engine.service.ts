// AdoreU — Growth Engine Service
// Purpose: Answer "Is my business expanding or contracting?"
// Sources: Customer (new & referrals), CustomerMembership, AppointmentService, CustomerPackage

import { db } from "@/lib/db"
import type { GrowthIntelligence } from "../types/business.types"

// ─── Helpers ────────────────────────────────────────────────────

function startOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

function daysAgo(n: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return startOfDay(d)
}

function changePercent(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 100)
}

// ─── Growth Engine Service ──────────────────────────────────────

export const growthEngineService = {

  async getGrowthIntelligence(workspaceId: string): Promise<GrowthIntelligence> {
    // We look at 30-day windows for growth metrics
    const daysAgo30 = daysAgo(30)
    const daysAgo60 = daysAgo(60)

    // Parallel queries
    const [
      newCustomersThisMonth,
      newCustomersLastMonth,
      referralsThisMonth,
      newMemberships,
      cancelledMemberships,
      apptsServicesThisMonth,
      apptsServicesLastMonth,
      allServices,
      packagesThisMonth,
      packagesLastMonth,
      recentVisits
    ] = await Promise.all([
      db.customer.count({
        where: { workspaceId, createdAt: { gte: daysAgo30 } },
      }),
      db.customer.count({
        where: { workspaceId, createdAt: { gte: daysAgo60, lt: daysAgo30 } },
      }),
      db.customer.count({
        where: { workspaceId, createdAt: { gte: daysAgo30 }, source: "referral" },
      }),
      db.customerMembership.count({
        where: { workspaceId, startDate: { gte: daysAgo30 } },
      }),
      db.customerMembership.count({
        where: { workspaceId, endDate: { gte: daysAgo30, lte: new Date() }, status: { in: ["cancelled", "expired"] } },
      }),
      db.appointmentService.groupBy({
        by: ['serviceId'],
        where: { appointment: { workspaceId, status: "completed", startsAt: { gte: daysAgo30 } } },
        _count: { serviceId: true }
      }),
      db.appointmentService.groupBy({
        by: ['serviceId'],
        where: { appointment: { workspaceId, status: "completed", startsAt: { gte: daysAgo60, lt: daysAgo30 } } },
        _count: { serviceId: true }
      }),
      db.service.findMany({
        where: { workspaceId },
        select: { id: true, categoryId: true }
      }),
      db.customerPackage.count({
        where: { workspaceId, createdAt: { gte: daysAgo30 } }
      }),
      db.customerPackage.count({
        where: { workspaceId, createdAt: { gte: daysAgo60, lt: daysAgo30 } }
      }),
      // For reactivations
      db.visit.findMany({
        where: { workspaceId, visitDate: { gte: daysAgo30 } },
        select: { customerId: true, visitDate: true }
      })
    ])

    // For reactivations, get previous visits
    const recentCustomerIds = Array.from(new Set(recentVisits.filter(v => v.customerId).map(v => v.customerId!)))
    const previousVisits = await db.visit.findMany({
      where: {
        workspaceId,
        customerId: { in: recentCustomerIds },
        visitDate: { lt: daysAgo30 }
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
    
    let reactivationsThisMonth = 0
    for (const cid of recentCustomerIds) {
      const prevDate = prevVisitMap.get(cid)
      if (prevDate) {
        const earliestRecent = recentVisits.filter(v => v.customerId === cid).sort((a,b) => a.visitDate.getTime() - b.visitDate.getTime())[0]
        const gapDays = Math.floor((earliestRecent.visitDate.getTime() - prevDate.getTime()) / 86400000)
        if (gapDays >= 60) reactivationsThisMonth++
      }
    }

    // ─── Metrics Calculation ──────────────────────────────────────

    const newCustomerVelocity = changePercent(newCustomersThisMonth, newCustomersLastMonth)
    const referralRate = newCustomersThisMonth > 0 
      ? Math.round((referralsThisMonth / newCustomersThisMonth) * 100) 
      : 0
    const membershipNetGrowth = newMemberships - cancelledMemberships

    // Service Demand Expansion (Optimized)
    const serviceCategoryMap = new Map<string, string | null>()
    allServices.forEach(s => serviceCategoryMap.set(s.id, s.categoryId))

    const categoryCountsThisMonth = new Map<string, number>()
    const categoryCountsLastMonth = new Map<string, number>()

    apptsServicesThisMonth.forEach(group => {
      const catId = serviceCategoryMap.get(group.serviceId)
      if (catId) {
        categoryCountsThisMonth.set(catId, (categoryCountsThisMonth.get(catId) || 0) + group._count.serviceId)
      }
    })

    apptsServicesLastMonth.forEach(group => {
      const catId = serviceCategoryMap.get(group.serviceId)
      if (catId) {
        categoryCountsLastMonth.set(catId, (categoryCountsLastMonth.get(catId) || 0) + group._count.serviceId)
      }
    })

    let fastestGrowingCategoryId: string | null = null
    let maxGrowth = 0

    categoryCountsThisMonth.forEach((count, catId) => {
      const lastCount = categoryCountsLastMonth.get(catId) || 0
      if (lastCount > 5) { // Need a minimum baseline to consider it growth
        const growth = changePercent(count, lastCount)
        if (growth > maxGrowth) {
          maxGrowth = growth
          fastestGrowingCategoryId = catId
        }
      }
    })

    let topGrowthSignal: string | null = null
    if (fastestGrowingCategoryId && maxGrowth > 10) {
      const cat = await db.serviceCategory.findUnique({ where: { id: fastestGrowingCategoryId } })
      if (cat) {
        topGrowthSignal = `${cat.name} services grew by ${maxGrowth}% this month`
      }
    } else if (newCustomerVelocity > 15) {
       topGrowthSignal = `New customer acquisition is up ${newCustomerVelocity}%`
    } else if (membershipNetGrowth > 0) {
       topGrowthSignal = `Membership base grew by ${membershipNetGrowth} members`
    }

    let topGrowthRisk: string | null = null
    if (referralRate < 10 && newCustomersThisMonth > 0) {
      topGrowthRisk = "Referral rate is low (<10%). Ask champions for referrals."
    } else if (newCustomerVelocity < -15 && newCustomersLastMonth > 5) {
      topGrowthRisk = `New customer acquisition dropped by ${Math.abs(newCustomerVelocity)}%`
    } else if (membershipNetGrowth < 0) {
      topGrowthRisk = `Membership base shrank by ${Math.abs(membershipNetGrowth)} members`
    }

    // ─── Growth Score ─────────────────────────────────────────────
    
    let vScore = 50
    if (newCustomerVelocity > 10) vScore = 100
    else if (newCustomerVelocity < 0) vScore = Math.max(0, 50 + newCustomerVelocity)

    const rScore = Math.min(100, (referralRate / 20) * 100)

    let mScore = 50
    if (membershipNetGrowth > 0) mScore = 100
    else if (membershipNetGrowth < 0) mScore = 0

    const reactScore = Math.min(100, (reactivationsThisMonth / 5) * 100)

    let sScore = 50
    if (maxGrowth > 10) sScore = 100
    else if (maxGrowth < 0) sScore = 0

    const packageGrowth = changePercent(packagesThisMonth, packagesLastMonth)
    let pScore = 50
    if (packageGrowth > 10) pScore = 100
    else if (packageGrowth < 0) pScore = Math.max(0, 50 + packageGrowth)

    const growthScore = Math.round(
      (vScore * 0.25) +
      (rScore * 0.20) +
      (mScore * 0.20) +
      (reactScore * 0.15) +
      (sScore * 0.10) +
      (pScore * 0.10)
    )

    let growthTrend: GrowthIntelligence["growthTrend"] = "steady"
    if (growthScore >= 80) growthTrend = "accelerating"
    else if (growthScore >= 60) growthTrend = "steady"
    else if (growthScore >= 40) growthTrend = "decelerating"
    else growthTrend = "contracting"

    return {
      growthScore,
      growthTrend,
      newCustomersThisMonth,
      newCustomersLastMonth,
      newCustomerVelocity,
      referralsThisMonth,
      referralRate,
      membershipNetGrowth,
      reactivationsThisMonth,
      topGrowthSignal,
      topGrowthRisk,
    }
  }
}
