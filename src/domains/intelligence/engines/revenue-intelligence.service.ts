// AdoreU — Revenue Intelligence Service
// Purpose: Answer "How is my money?" with real data.
// Sources: Invoice, InvoiceItem, Payment, CommissionLedger, InternalConsumption, Expense
// Optimized for DB-level aggregation (no N+1 or Memory bloat)

import { db } from "@/lib/db"
import type {
  RevenueIntelligence,
  RevenuePeriod,
  RevenueBreakdown,
  EstimatedProfit,
} from "../types/business.types"

// ─── Helpers ────────────────────────────────────────────────────

function startOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

function endOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(23, 59, 59, 999)
  return d
}

function daysAgo(n: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return startOfDay(d)
}

function direction(current: number, previous: number): "up" | "down" | "stable" {
  if (previous === 0) return current > 0 ? "up" : "stable"
  const pct = ((current - previous) / previous) * 100
  if (pct > 2) return "up"
  if (pct < -2) return "down"
  return "stable"
}

function changePercent(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 100)
}

function parseSum(val: unknown): number {
  if (!val) return 0
  return Number(val)
}

// ─── Revenue Intelligence Service ───────────────────────────────

export const revenueIntelligenceService = {

  async getRevenueIntelligence(workspaceId: string): Promise<RevenueIntelligence> {
    const now = new Date()
    const todayStart = startOfDay(now)
    const todayEnd = endOfDay(now)

    // Parallel DB Aggregations
    const [
      todayInvAgg,
      yesterdayInvAgg,
      weekInvAgg,
      weekInvCount,
      prevWeekInvAgg,
      prevWeekInvCount,
      monthInvAgg,
      prevMonthInvAgg,
      todayItemsGroup,
      monthItemsGroup,
      unpaidInvAgg,
      futureAppointments,
      atRiskCustomers,
      productInvoiceItems,
      commissionsAgg,
      expensesAgg,
    ] = await Promise.all([
      db.invoice.aggregate({
        where: { workspaceId, status: "paid", createdAt: { gte: todayStart, lte: todayEnd } },
        _sum: { amountPaid: true, subtotal: true, discountAmount: true },
      }),
      db.invoice.aggregate({
        where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(1), lt: todayStart } },
        _sum: { amountPaid: true },
      }),
      db.invoice.aggregate({
        where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(7) } },
        _sum: { amountPaid: true, subtotal: true, discountAmount: true, totalAmount: true },
      }),
      db.invoice.count({
        where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(7) } },
      }),
      db.invoice.aggregate({
        where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(14), lt: daysAgo(7) } },
        _sum: { amountPaid: true },
      }),
      db.invoice.count({
        where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(14), lt: daysAgo(7) } },
      }),
      db.invoice.aggregate({
        where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(30) } },
        _sum: { amountPaid: true, subtotal: true, discountAmount: true, totalAmount: true },
      }),
      db.invoice.aggregate({
        where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(60), lt: daysAgo(30) } },
        _sum: { amountPaid: true },
      }),
      db.invoiceItem.groupBy({
        by: ['itemType'],
        where: { workspaceId, invoice: { status: "paid", createdAt: { gte: todayStart, lte: todayEnd } } },
        _sum: { totalPrice: true },
      }),
      db.invoiceItem.groupBy({
        by: ['itemType'],
        where: { workspaceId, invoice: { status: "paid", createdAt: { gte: daysAgo(30) } } },
        _sum: { totalPrice: true },
      }),
      db.invoice.aggregate({
        where: { workspaceId, status: { in: ["finalized", "partially_paid"] } },
        _sum: { balanceDue: true },
      }),
      db.appointment.findMany({
        where: { workspaceId, startsAt: { gt: now, lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) }, status: { notIn: ["cancelled", "no_show"] } },
        include: { appointmentServices: { include: { service: { select: { price: true } } } } },
      }),
      // For revenue at risk, we still need individuals, but we can limit fields
      db.customer.findMany({
        where: { workspaceId, relationshipHealth: { in: ["at_risk", "overdue"] }, status: "active" },
        select: { lifetimeValue: true, totalVisits: true },
      }),
      db.invoiceItem.findMany({
        where: { 
          workspaceId, 
          itemType: "product",
          invoice: { status: "paid", finalizedAt: { gte: daysAgo(30) } }
        },
        select: { itemId: true, quantity: true }
      }),
      db.commissionLedger.aggregate({
        where: { workspaceId, createdAt: { gte: daysAgo(30) } },
        _sum: { amount: true },
      }),
      db.expense.aggregate({
        where: { workspaceId, date: { gte: daysAgo(30) } },
        _sum: { amount: true },
      }),
    ])

    // ─── Revenue Periods ─────────────────────────────────────────

    const todayRev = parseSum(todayInvAgg._sum.amountPaid)
    const yesterdayRev = parseSum(yesterdayInvAgg._sum.amountPaid)
    const weekRev = parseSum(weekInvAgg._sum.amountPaid)
    const prevWeekRev = parseSum(prevWeekInvAgg._sum.amountPaid)
    const monthRev = parseSum(monthInvAgg._sum.amountPaid)
    const prevMonthRev = parseSum(prevMonthInvAgg._sum.amountPaid)

    const today: RevenuePeriod = {
      current: todayRev,
      previous: yesterdayRev,
      changePercent: changePercent(todayRev, yesterdayRev),
      direction: direction(todayRev, yesterdayRev),
    }

    const week: RevenuePeriod = {
      current: weekRev,
      previous: prevWeekRev,
      changePercent: changePercent(weekRev, prevWeekRev),
      direction: direction(weekRev, prevWeekRev),
    }

    const month: RevenuePeriod = {
      current: monthRev,
      previous: prevMonthRev,
      changePercent: changePercent(monthRev, prevMonthRev),
      direction: direction(monthRev, prevMonthRev),
    }

    // ─── Breakdown ───────────────────────────────────────────────

    const breakdownItems = monthItemsGroup.length > 0 ? monthItemsGroup : todayItemsGroup
    const breakdown: RevenueBreakdown = { services: 0, products: 0, memberships: 0, packages: 0 }

    for (const item of breakdownItems) {
      const price = parseSum(item._sum.totalPrice)
      switch (item.itemType) {
        case "service": breakdown.services += price; break;
        case "product": breakdown.products += price; break;
        case "membership": breakdown.memberships += price; break;
        case "package": breakdown.packages += price; break;
      }
    }

    // ─── Average Bill Value ──────────────────────────────────────

    const weekAvgBill = weekInvCount > 0 ? Math.round(weekRev / weekInvCount) : 0
    const prevWeekAvgBill = prevWeekInvCount > 0 ? Math.round(prevWeekRev / prevWeekInvCount) : 0

    // ─── Collection & Discount Rates ─────────────────────────────

    const monthSubtotal = parseSum(monthInvAgg._sum.subtotal)
    const monthDiscount = parseSum(monthInvAgg._sum.discountAmount)
    const monthTotal = parseSum(monthInvAgg._sum.totalAmount)

    const collectionRate = monthTotal > 0 ? Math.round((monthRev / monthTotal) * 100) : 100
    const discountRate = monthSubtotal > 0 ? Math.round((monthDiscount / monthSubtotal) * 100) : 0
    const outstandingBalance = parseSum(unpaidInvAgg._sum.balanceDue)

    // ─── Forecast (7d) ───────────────────────────────────────────

    let forecast7d = 0
    for (const apt of futureAppointments) {
      for (const svc of apt.appointmentServices) {
        forecast7d += Number(svc.service?.price || 0)
      }
    }

    // ─── Revenue At Risk ─────────────────────────────────────────

    let revenueAtRisk = 0
    for (const cust of atRiskCustomers) {
      const annualEstimate = cust.totalVisits > 0
        ? (Number(cust.lifetimeValue) / Math.max(cust.totalVisits, 1)) * 12
        : 0
      revenueAtRisk += annualEstimate * 0.3 // 30% risk-weighted
    }

    // ─── Estimated Profit ────────────────────────────────────────

    const totalCommissions = parseSum(commissionsAgg._sum.amount)
    const totalExpenses = parseSum(expensesAgg._sum.amount)
    
    // ─── Calculate Actual Product Costs (COGS) ───────────────────
    const productIds = Array.from(new Set(productInvoiceItems.map(i => i.itemId)))
    const products = await db.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, costPrice: true }
    })
    const productCostMap = new Map(products.map(p => [p.id, Number(p.costPrice || 0)]))
    
    let totalProductCosts = 0
    for (const item of productInvoiceItems) {
      totalProductCosts += (productCostMap.get(item.itemId) || 0) * item.quantity
    }
    totalProductCosts = Math.round(totalProductCosts)

    const estProfit = monthRev - totalCommissions - totalProductCosts - totalExpenses
    const estMargin = monthRev > 0 ? Math.round((estProfit / monthRev) * 100) : 0

    const missingComponents: string[] = []
    let completeness: EstimatedProfit["completeness"] = "complete"

    if (totalExpenses === 0) {
      missingComponents.push("Fixed expenses (rent, utilities)")
      completeness = totalCommissions === 0 && totalProductCosts === 0 ? "revenue_only" : "partial"
    }
    if (totalCommissions === 0 && totalProductCosts === 0 && totalExpenses === 0) {
      completeness = "revenue_only"
    } else if (totalExpenses > 0 && totalCommissions > 0) {
      completeness = "good"
    }

    const estimatedProfit: EstimatedProfit = {
      revenue: monthRev,
      commissions: totalCommissions,
      productCosts: totalProductCosts,
      knownExpenses: totalExpenses,
      estimatedProfit: estProfit,
      estimatedMarginPercent: estMargin,
      completeness,
      missingComponents,
    }

    return {
      today,
      week,
      month,
      breakdown,
      avgBillValue: weekAvgBill,
      avgBillTrend: direction(weekAvgBill, prevWeekAvgBill),
      collectionRate,
      discountRate,
      outstandingBalance,
      forecast7d,
      revenueAtRisk: Math.round(revenueAtRisk),
      estimatedProfit,
    }
  },
}
