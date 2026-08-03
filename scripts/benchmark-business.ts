// AdoreU — Business Page Benchmark Script
// Usage: npx tsx scripts/benchmark-business.ts
// Measures end-to-end server time of getBusinessPulse()

import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@prisma/client"
import * as dotenv from "dotenv"
import path from "path"

dotenv.config({ path: path.resolve(process.cwd(), ".env") })

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const db = new PrismaClient({ adapter, log: [] })

// Inline the service functions directly here so we avoid Next.js import issues
async function benchmarkBusinessPage() {
  const RUNS = 3

  // Find first workspace
  const workspace = await db.workspace.findFirst()
  if (!workspace) {
    console.error("No workspace found in database. Ensure seed data exists.")
    process.exit(1)
  }
  const workspaceId = workspace.id

  console.log(`\n=== AdoreU Business Page Benchmark ===`)
  console.log(`Workspace: ${workspace.name} (${workspaceId})`)
  console.log(`Runs per measurement: ${RUNS}`)
  console.log(`Database: Supabase (remote)`)
  console.log(`======================================\n`)

  const times: number[] = []

  for (let i = 1; i <= RUNS; i++) {
    const start = performance.now()

    const now = new Date()
    const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(0,0,0,0); return d }
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
    const sevenDaysAgo = new Date(todayStart); sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
    const thirtyDaysAgo = new Date(todayStart); thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const sixMonthsAgo = new Date(); sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

    // ── Simulate getBusinessPulse() exactly as it exists ──────────
    // WAVE 1: 8 service-level parallel calls (each containing their own queries)
    const wave1Start = performance.now()

    // Revenue Intelligence (16 queries + 1 sequential product query)
    const revenueQueries = await Promise.all([
      db.invoice.aggregate({ where: { workspaceId, status: "paid", createdAt: { gte: todayStart } }, _sum: { amountPaid: true } }),
      db.invoice.aggregate({ where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(1), lt: todayStart } }, _sum: { amountPaid: true } }),
      db.invoice.aggregate({ where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(7) } }, _sum: { amountPaid: true } }),
      db.invoice.count({ where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(7) } } }),
      db.invoice.aggregate({ where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(14), lt: daysAgo(7) } }, _sum: { amountPaid: true } }),
      db.invoice.count({ where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(14), lt: daysAgo(7) } } }),
      db.invoice.aggregate({ where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(30) } }, _sum: { amountPaid: true } }),
      db.invoice.aggregate({ where: { workspaceId, status: "paid", createdAt: { gte: daysAgo(60), lt: daysAgo(30) } }, _sum: { amountPaid: true } }),
      db.invoiceItem.groupBy({ by: ["itemType"], where: { workspaceId, invoice: { status: "paid", createdAt: { gte: todayStart } } }, _sum: { totalPrice: true } }),
      db.invoiceItem.groupBy({ by: ["itemType"], where: { workspaceId, invoice: { status: "paid", createdAt: { gte: daysAgo(30) } } }, _sum: { totalPrice: true } }),
      db.invoice.aggregate({ where: { workspaceId, status: { in: ["finalized", "partially_paid"] } }, _sum: { balanceDue: true } }),
      db.appointment.findMany({ where: { workspaceId, startsAt: { gt: now, lte: new Date(now.getTime() + 7 * 86400000) }, status: { notIn: ["cancelled", "no_show"] } }, include: { appointmentServices: { include: { service: { select: { price: true } } } } } }),
      db.customer.findMany({ where: { workspaceId, relationshipHealth: { in: ["at_risk", "overdue"] }, status: "active" }, select: { lifetimeValue: true, totalVisits: true } }),
      db.invoiceItem.findMany({ where: { workspaceId, itemType: "product", invoice: { status: "paid", finalizedAt: { gte: daysAgo(30) } } }, select: { itemId: true, quantity: true } }),
      db.commissionLedger.aggregate({ where: { workspaceId, createdAt: { gte: daysAgo(30) } }, _sum: { amount: true } }),
      db.expense.aggregate({ where: { workspaceId, date: { gte: daysAgo(30) } }, _sum: { amount: true } }),
    ])
    // Sequential follow-up in revenue service
    const productItems = revenueQueries[13] as any[]
    const productIds = [...new Set(productItems.map((i: any) => i.itemId))]
    if (productIds.length > 0) {
      await db.product.findMany({ where: { id: { in: productIds } }, select: { id: true, costPrice: true } })
    }

    // Retention Intelligence (8 queries + 2 sequential visit queries)
    const retentionBatch = await Promise.all([
      db.customer.findMany({ where: { workspaceId, status: "active" }, select: { id: true, lifetimeValue: true, totalVisits: true, relationshipHealth: true, _count: { select: { referrals: true } } } }),
      db.customer.count({ where: { workspaceId, status: "active", lastVisitDate: { gte: daysAgo(90) } } }),
      db.appointment.count({ where: { workspaceId, status: { in: ["service_complete", "checkout_pending", "checked_out", "closed"] }, startsAt: { gte: daysAgo(30) } } }),
      db.appointment.count({ where: { workspaceId, status: { in: ["service_complete", "checkout_pending", "checked_out", "closed"] }, startsAt: { gte: daysAgo(30) }, customer: { appointments: { some: { startsAt: { gt: now }, status: { notIn: ["cancelled", "no_show"] } } } } } }),
      db.customer.count({ where: { workspaceId, createdAt: { gte: daysAgo(30) } } }),
      db.customer.count({ where: { workspaceId, createdAt: { gte: daysAgo(60), lt: daysAgo(30) } } }),
      db.customer.count({ where: { workspaceId, status: "active", relationshipHealth: { in: ["at_risk", "overdue"] }, updatedAt: { gte: daysAgo(60), lt: daysAgo(30) } } }),
      db.customer.findMany({ where: { workspaceId, relationshipHealth: { in: ["at_risk", "overdue"] }, status: "active" }, take: 5, orderBy: { lifetimeValue: "desc" }, select: { id: true, fullName: true, phone: true, isVip: true, lifetimeValue: true, totalVisits: true, lastVisitDate: true, relationshipHealth: true, createdAt: true } }),
    ])
    // Sequential visit waterfalls in retention service
    const recentVisits = await db.visit.findMany({ where: { workspaceId, visitDate: { gte: daysAgo(30) } }, select: { customerId: true, visitDate: true } })
    const recentCids = [...new Set(recentVisits.filter(v => v.customerId).map(v => v.customerId!))]
    if (recentCids.length > 0) {
      await db.visit.findMany({ where: { workspaceId, customerId: { in: recentCids }, visitDate: { lt: daysAgo(30) } }, orderBy: { visitDate: "desc" }, select: { customerId: true, visitDate: true } })
    }

    // Growth Engine (11 queries + 1 sequential visit query)
    const growthBatch = await Promise.all([
      db.customer.count({ where: { workspaceId, createdAt: { gte: daysAgo(30) } } }),
      db.customer.count({ where: { workspaceId, createdAt: { gte: daysAgo(60), lt: daysAgo(30) } } }),
      db.customer.count({ where: { workspaceId, createdAt: { gte: daysAgo(30) }, source: "referral" } }),
      Promise.resolve(0),
      Promise.resolve(0),
      db.appointmentService.groupBy({ by: ["serviceId"], where: { appointment: { workspaceId, status: { in: ["service_complete", "checkout_pending", "checked_out", "closed"] }, startsAt: { gte: daysAgo(30) } } }, _count: { serviceId: true } }),
      db.appointmentService.groupBy({ by: ["serviceId"], where: { appointment: { workspaceId, status: { in: ["service_complete", "checkout_pending", "checked_out", "closed"] }, startsAt: { gte: daysAgo(60), lt: daysAgo(30) } } }, _count: { serviceId: true } }),
      db.service.findMany({ where: { workspaceId }, select: { id: true, categoryId: true } }),
      Promise.resolve(0),
      Promise.resolve(0),
      db.visit.findMany({ where: { workspaceId, visitDate: { gte: daysAgo(30) } }, select: { customerId: true, visitDate: true } }),
    ])
    // Sequential visit query in growth
    const growthRecentCids = [...new Set((growthBatch[10] as any[]).filter(v => v.customerId).map((v: any) => v.customerId!))]
    if (growthRecentCids.length > 0) {
      await db.visit.findMany({ where: { workspaceId, customerId: { in: growthRecentCids }, visitDate: { lt: daysAgo(30) } }, orderBy: { visitDate: "desc" }, select: { customerId: true, visitDate: true } })
    }

    // BusinessHealth now uses computeHealthScore — ZERO duplicate queries
    const healthDupTime = 0 // Eliminated by deduplication

    // Capacity + Operational + Service Intelligence (remaining services)
    await Promise.all([
      db.teamMember.findMany({ where: { workspaceId, status: "active", roleLegacy: { in: ["professional", "owner"] } }, select: { id: true, fullName: true } }),
      db.appointment.findMany({ where: { workspaceId, startsAt: { gte: sevenDaysAgo }, status: { notIn: ["cancelled", "no_show"] } }, select: { startsAt: true, endsAt: true, primaryStaffId: true, estimatedDurationMinutes: true } }),
      db.appointment.findMany({ where: { workspaceId, startsAt: { gte: thirtyDaysAgo }, deletedAt: null }, select: { status: true, startsAt: true, checkedInAt: true, serviceStartedAt: true } }),
      db.appointment.count({ where: { workspaceId, status: { in: ["service_complete", "checkout_pending", "checked_out", "closed"] }, startsAt: { gte: thirtyDaysAgo }, customer: { appointments: { some: { startsAt: { gt: now }, status: { notIn: ["cancelled", "no_show"] } } } } } }),
    ])

    const wave1Time = performance.now() - wave1Start

    // WAVE 2: Sequential — decisionEngineService
    const wave2Start = performance.now()
    await Promise.all([
      db.businessDecisionRecord.findFirst({ where: { workspaceId, status: { in: ["proposed", "accepted", "waiting_for_outcome"] } }, orderBy: { createdAt: "desc" } }),
      db.signal.findFirst({ where: { workspaceId, status: "active", severity: "critical" }, orderBy: { createdAt: "desc" } }),
      db.opportunity.findFirst({ where: { workspaceId, status: "identified", type: "vip_at_risk" }, orderBy: { potentialValue: "desc" } }),
    ])
    const wave2Time = performance.now() - wave2Start

    // WAVE 3: Sequential — 12 raw DB queries in business.actions.ts
    const wave3Start = performance.now()
    await Promise.all([
      db.opportunity.findMany({ where: { workspaceId, status: "identified" }, orderBy: [{ potentialValue: "desc" }], take: 5 }),
      db.customer.count({ where: { workspaceId, isVip: true, status: "active" } }),
      db.feedback.aggregate({ where: { workspaceId, createdAt: { gte: thirtyDaysAgo } }, _avg: { rating: true }, _count: true }),
      db.businessDecisionRecord.findMany({ where: { workspaceId, status: "completed" }, orderBy: { completedAt: "desc" }, take: 5 }),
      db.invoice.groupBy({ by: ["createdAt"], where: { workspaceId, status: "paid", createdAt: { gte: sixMonthsAgo } }, _sum: { amountPaid: true } }),
      db.product.findMany({ where: { workspaceId, deletedAt: null }, include: { inventoryItem: true } }),
      db.appointment.count({ where: { workspaceId, status: "no_show", startsAt: { gte: thirtyDaysAgo } } }),
      db.appointment.count({ where: { workspaceId, status: "cancelled", startsAt: { gte: thirtyDaysAgo } } }),
      db.appointment.count({ where: { workspaceId, startsAt: { gte: thirtyDaysAgo }, deletedAt: null } }),
      db.appointment.groupBy({ by: ["primaryStaffId"], where: { workspaceId, status: { in: ["closed", "checked_out", "checkout_pending", "service_complete", "processing", "checked_in", "in_service"] }, startsAt: { gte: sevenDaysAgo } }, _count: { id: true }, _sum: { estimatedDurationMinutes: true } }),
      db.teamMember.findMany({ where: { workspaceId, status: "active", roleLegacy: { in: ["professional", "owner"] } }, select: { id: true, fullName: true } }),
      db.healthSnapshot.findFirst({ where: { workspaceId, type: "business" }, orderBy: { snapshotAt: "desc" } }),
    ])
    const wave3Time = performance.now() - wave3Start

    const totalTime = performance.now() - start

    console.log(`Run ${i}: ${Math.round(totalTime)}ms total | Wave1: ${Math.round(wave1Time)}ms | Wave2: ${Math.round(wave2Time)}ms | Wave3: ${Math.round(wave3Time)}ms | HealthDup: ${Math.round(healthDupTime)}ms`)
    times.push(totalTime)
  }

  const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length)
  const min = Math.round(Math.min(...times))
  const max = Math.round(Math.max(...times))
  console.log(`\n📊 BASELINE RESULT: avg=${avg}ms | min=${min}ms | max=${max}ms`)

  await db.$disconnect()
}

benchmarkBusinessPage().catch(console.error)
