"use server"

import { ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"

export type SalesListFilters = {
  startDate?: string
  endDate?: string
  status?: string
  staffId?: string
  paymentMethod?: string
  search?: string
}

export type SalesListItem = {
  id: string
  ref: string
  date: string
  clientName: string | null
  clientId: string | null
  staffName: string | null
  staffId: string | null
  services: string[]
  status: string
  subtotal: number
  discountAmount: number
  taxAmount: number
  tipAmount: number
  grandTotal: number
  paymentMethods: string[]
}

export async function getSalesListAction(filters: SalesListFilters = {}) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    // Build date range
    const where: any = {
      workspaceId,
      status: { in: ["draft", "finalized", "paid", "partially_paid", "refunded", "partially_refunded", "void", "locked"] }
    }

    if (filters.startDate) {
      where.createdAt = { ...where.createdAt, gte: new Date(filters.startDate) }
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate)
      end.setDate(end.getDate() + 1) // Include the end date
      where.createdAt = { ...where.createdAt, lt: end }
    }
    if (filters.status && filters.status !== "all") {
      if (filters.status === "pending") {
        where.status = "finalized"
      } else if (filters.status === "voided") {
        where.status = "void"
      } else {
        where.status = filters.status
      }
    }

    if (filters.search) {
      where.OR = [
        { ref: { contains: filters.search, mode: "insensitive" } },
        { customer: { fullName: { contains: filters.search, mode: "insensitive" } } },
      ]
    }

    const invoices = await db.invoice.findMany({
      where,
      include: {
        items: true,
        payments: true,
        tipAllocations: true,
        customer: {
          select: { id: true, fullName: true }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 200
    })

    // Get staff names
    const staffIds = new Set<string>()
    invoices.forEach(inv => {
      inv.items.forEach(item => {
        if (item.soldByStaffId) staffIds.add(item.soldByStaffId)
      })
    })
    const staffMembers = staffIds.size > 0
      ? await db.teamMember.findMany({
          where: { id: { in: Array.from(staffIds) } },
          select: { id: true, fullName: true }
        })
      : []
    const staffNameMap = new Map(staffMembers.map(s => [s.id, s.fullName]))

    let result: SalesListItem[] = invoices.map(inv => {
      const serviceNames = inv.items
        .filter(item => item.itemType === "service")
        .map(item => item.itemName)

      const primaryStaffId = inv.items.find(item => item.soldByStaffId)?.soldByStaffId || null
      const tipTotal = inv.tipAllocations.reduce((sum, t) => sum + Number(t.amount), 0)

      const paymentMethods = [...new Set(inv.payments.map(p => p.method))]

      return {
        id: inv.id,
        ref: inv.invoiceNumber || inv.id.slice(-6).toUpperCase(),
        date: inv.createdAt.toISOString(),
        clientName: inv.customer?.fullName || null,
        clientId: inv.customerId || null,
        staffName: primaryStaffId ? (staffNameMap.get(primaryStaffId) || null) : null,
        staffId: primaryStaffId,
        services: serviceNames,
        status: inv.status,
        subtotal: Number(inv.subtotal),
        discountAmount: Number(inv.discountAmount),
        taxAmount: Number(inv.taxAmount),
        tipAmount: tipTotal,
        grandTotal: Number(inv.totalAmount),
        paymentMethods
      }
    })

    // Apply search filter (client-side for simplicity)
    if (filters.search) {
      const q = filters.search.toLowerCase()
      result = result.filter(item =>
        item.clientName?.toLowerCase().includes(q) ||
        item.ref.toLowerCase().includes(q) ||
        item.staffName?.toLowerCase().includes(q) ||
        item.services.some(s => s.toLowerCase().includes(q))
      )
    }

    // Apply staff filter
    if (filters.staffId) {
      result = result.filter(item => item.staffId === filters.staffId)
    }

    // Apply payment method filter
    if (filters.paymentMethod && filters.paymentMethod !== "all") {
      result = result.filter(item => item.paymentMethods.includes(filters.paymentMethod!))
    }

    // Compute summary
    const totalRevenue = result.reduce((sum, item) => sum + item.grandTotal, 0)
    const totalDiscount = result.reduce((sum, item) => sum + item.discountAmount, 0)
    const totalTax = result.reduce((sum, item) => sum + item.taxAmount, 0)
    const totalTips = result.reduce((sum, item) => sum + item.tipAmount, 0)

    return ok({
      items: result,
      summary: {
        count: result.length,
        totalRevenue,
        totalDiscount,
        totalTax,
        totalTips,
        netRevenue: totalRevenue - totalDiscount
      }
    })
  } catch (e) {
    return fail(e)
  }
}

/** Get the list of staff for the filter dropdown */
export async function getSalesFilterOptionsAction() {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    const staff = await db.teamMember.findMany({
      where: { workspaceId, status: "active" },
      select: { id: true, fullName: true },
      orderBy: { fullName: "asc" }
    })

    return ok({ staff })
  } catch (e) {
    return fail(e)
  }
}
