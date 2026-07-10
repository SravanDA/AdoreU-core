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
        customerName: inv.customer?.fullName ?? "Walk-in",
        amount: Number(inv.totalAmount),
      })),
    }
  },
}
