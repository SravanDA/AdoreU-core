"use server"

import { ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { requireCapability } from "@/lib/capability"

export type StaffCommissionSummary = {
  staffId: string
  staffName: string
  totalEarned: number
  pendingAmount: number
  paidAmount: number
  serviceCount: number
  productCount: number
  avgCommissionRate: number
}

export type CommissionEntry = {
  id: string
  staffName: string
  staffId: string
  amount: number
  status: string
  source: string
  invoiceNumber: string | null
  itemName: string | null
  createdAt: string
}

export async function getCommissionDashboardAction(filters?: {
  startDate?: string
  endDate?: string
  staffId?: string
}) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    const where: any = { workspaceId }

    if (filters?.startDate) {
      where.createdAt = { ...where.createdAt, gte: new Date(filters.startDate) }
    }
    if (filters?.endDate) {
      const end = new Date(filters.endDate)
      end.setDate(end.getDate() + 1)
      where.createdAt = { ...where.createdAt, lt: end }
    }
    if (filters?.staffId) {
      where.staffId = filters.staffId
    }

    const ledgerEntries = await db.commissionLedger.findMany({
      where,
      include: {
        staff: { select: { id: true, fullName: true } },
        invoice: { select: { invoiceNumber: true } },
        invoiceItem: { select: { itemName: true, itemType: true } }
      },
      orderBy: { createdAt: "desc" }
    })

    // Build staff summaries
    const staffMap = new Map<string, StaffCommissionSummary>()

    ledgerEntries.forEach(entry => {
      const existing = staffMap.get(entry.staffId) || {
        staffId: entry.staffId,
        staffName: entry.staff.fullName,
        totalEarned: 0,
        pendingAmount: 0,
        paidAmount: 0,
        serviceCount: 0,
        productCount: 0,
        avgCommissionRate: 0
      }

      const amount = Number(entry.amount)
      existing.totalEarned += amount

      if (entry.status === "pending") {
        existing.pendingAmount += amount
      } else if (entry.status === "paid") {
        existing.paidAmount += amount
      }

      if (entry.invoiceItem?.itemType === "service") {
        existing.serviceCount++
      } else if (entry.invoiceItem?.itemType === "product") {
        existing.productCount++
      }

      staffMap.set(entry.staffId, existing)
    })

    const staffSummaries = Array.from(staffMap.values())
      .sort((a, b) => b.totalEarned - a.totalEarned)

    // Build entries list
    const entries: CommissionEntry[] = ledgerEntries.map(entry => ({
      id: entry.id,
      staffName: entry.staff.fullName,
      staffId: entry.staffId,
      amount: Number(entry.amount),
      status: entry.status,
      source: entry.source,
      invoiceNumber: entry.invoice.invoiceNumber,
      itemName: entry.invoiceItem?.itemName || null,
      createdAt: entry.createdAt.toISOString()
    }))

    // Grand totals
    const totalCommissions = entries.reduce((sum, e) => sum + e.amount, 0)
    const totalPending = entries.filter(e => e.status === "pending").reduce((sum, e) => sum + e.amount, 0)
    const totalPaid = entries.filter(e => e.status === "paid").reduce((sum, e) => sum + e.amount, 0)

    return ok({
      staffSummaries,
      entries,
      totals: {
        total: totalCommissions,
        pending: totalPending,
        paid: totalPaid,
        staffCount: staffSummaries.length
      }
    })
  } catch (e) {
    return fail(e)
  }
}

export async function markCommissionsPaidAction(staffId: string, upToDate: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:commission.pay" })
    const workspaceId = session.workspace.id

    const cutoff = new Date(upToDate)
    cutoff.setDate(cutoff.getDate() + 1)

    const updated = await db.commissionLedger.updateMany({
      where: {
        workspaceId,
        staffId,
        status: "pending",
        createdAt: { lt: cutoff }
      },
      data: { status: "paid" }
    })

    return ok({ count: updated.count })
  } catch (e) {
    return fail(e)
  }
}
