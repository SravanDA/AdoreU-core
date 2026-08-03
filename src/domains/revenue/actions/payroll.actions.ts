"use server"

import { loadSession } from "@/lib/session"
import { payrollExportService } from "../services/payroll-export.service"
import { db } from "@/lib/db"
import { requireCapability } from "@/lib/capability"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { z } from "zod"

const updateCommissionRuleSchema = z.object({
  rate: z.number().min(0).max(100),
  commissionType: z.enum(["percentage", "fixed"]).optional(),
  deductBackbarCost: z.boolean().optional(),
  slidingScaleTiers: z.any().optional(),
  categoryId: z.string().optional()
})

export async function getPayRunsAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:payroll.view" })

    const payRuns = await db.payRun.findMany({
      where: { workspaceId: session.workspace.id },
      orderBy: { periodStart: 'desc' }
    })

    return ok(serializeClient(payRuns))
  } catch (error: any) {
    return fail(error)
  }
}

export async function generatePayrollExportAction(payRunId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:payroll.export" })
    
    const csvContent = await payrollExportService.generateExportCsv(session.workspace.id, payRunId)
    return ok(csvContent)
  } catch (error: any) {
    return fail(error)
  }
}

export async function getStaffCommissionRulesAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:commission.view" })

    const staffMembers = await db.teamMember.findMany({
      where: { workspaceId: session.workspace.id },
      include: {
        commissionRules: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      }
    })

    return ok(serializeClient(staffMembers))
  } catch (error: any) {
    return fail(error)
  }
}

export async function updateStaffCommissionRuleAction(staffId: string, input: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:commission.edit" })

    const parsed = updateCommissionRuleSchema.parse(input)
    
    let activeRule = await db.staffCommissionRule.findFirst({
      where: { workspaceId: session.workspace.id, staffId, effectiveTo: null }
    })

    if (activeRule) {
      await db.staffCommissionRule.update({
        where: { id: activeRule.id },
        data: {
          rate: parsed.rate,
          commissionType: parsed.commissionType,
          deductBackbarCost: parsed.deductBackbarCost,
          slidingScaleTiers: parsed.slidingScaleTiers,
          categoryId: parsed.categoryId || null
        }
      })
    } else {
      await db.staffCommissionRule.create({
        data: {
          workspaceId: session.workspace.id,
          staffId,
          rate: parsed.rate,
          commissionType: parsed.commissionType || "percentage",
          deductBackbarCost: parsed.deductBackbarCost || false,
          slidingScaleTiers: parsed.slidingScaleTiers || null,
          categoryId: parsed.categoryId || null,
          effectiveFrom: new Date()
        }
      })
    }

    return ok(true)
  } catch (error: any) {
    return fail(error)
  }
}

export async function getCategoriesForCommissionAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:commission.view" })

    const [serviceCategories, productCategories] = await Promise.all([
      db.serviceCategory.findMany({ where: { workspaceId: session.workspace.id }, select: { id: true, name: true } }),
      db.productCategory.findMany({ where: { workspaceId: session.workspace.id }, select: { id: true, name: true } })
    ])

    return ok(serializeClient({
      serviceCategories,
      productCategories
    }))
  } catch (error: any) {
    return fail(error)
  }
}

export async function getStaffCommissionDashboardAction(staffId: string) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    
    // Determine this week's boundaries
    const today = new Date()
    const currentWeekStart = new Date(today)
    currentWeekStart.setDate(today.getDate() - today.getDay()) // Sunday
    currentWeekStart.setHours(0, 0, 0, 0)
    
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)

    const ledgers = await db.commissionLedger.findMany({
      where: {
        workspaceId,
        staffId,
        createdAt: { gte: currentMonthStart }
      },
      include: {
        invoiceItem: true
      }
    })

    let thisMonthEarnings = 0
    let thisWeekEarnings = 0
    let serviceEarnings = 0
    let productEarnings = 0
    let thisMonthRevenue = 0

    for (const l of ledgers) {
      const amount = Number(l.amount || 0)
      const rev = Number(l.netCommissionableAmount || 0)
      thisMonthEarnings += amount
      thisMonthRevenue += rev

      if (new Date(l.createdAt) >= currentWeekStart) {
        thisWeekEarnings += amount
        if (l.invoiceItem?.itemType === "service") {
          serviceEarnings += amount
        } else if (l.invoiceItem?.itemType === "product") {
          productEarnings += amount
        }
      }
    }

    const activeRule = await db.staffCommissionRule.findFirst({
      where: { workspaceId, staffId, effectiveTo: null },
      orderBy: { createdAt: 'desc' }
    })

    let currentRate = activeRule ? Number(activeRule.rate) : 0
    let nextTier: { threshold: number, rate: number } | null = null
    let revenueToNextTier = 0

    if (activeRule?.slidingScaleTiers && Array.isArray(activeRule.slidingScaleTiers)) {
      const tiers = activeRule.slidingScaleTiers as { threshold: number, rate: number }[]
      tiers.sort((a, b) => a.threshold - b.threshold)

      for (let i = 0; i < tiers.length; i++) {
        if (thisMonthRevenue >= tiers[i].threshold) {
          currentRate = tiers[i].rate
          if (i + 1 < tiers.length) {
            nextTier = tiers[i + 1]
          } else {
            nextTier = null
          }
        }
      }
      
      // If revenue is below the very first tier
      if (tiers.length > 0 && thisMonthRevenue < tiers[0].threshold) {
        nextTier = tiers[0]
      }

      if (nextTier) {
        revenueToNextTier = nextTier.threshold - thisMonthRevenue
      }
    }

    return ok(serializeClient({
      thisWeekEarnings,
      thisMonthEarnings,
      thisMonthRevenue,
      serviceEarnings,
      productEarnings,
      currentRate,
      nextTier,
      revenueToNextTier
    }))

  } catch (error: any) {
    return fail(error)
  }
}
