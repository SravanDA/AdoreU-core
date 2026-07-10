"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"

export async function getDailyRevenueReport() {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Fetch Payments from today for Cash Accounting
    const payments = await db.payment.findMany({
      where: {
        workspaceId,
        createdAt: {
          gte: today,
          lt: tomorrow
        }
      }
    })

    let totalCollected = 0
    const byMethodMap = new Map<string, number>()

    payments.forEach(payment => {
      totalCollected += Number(payment.amount)
      const current = byMethodMap.get(payment.method) || 0
      byMethodMap.set(payment.method, current + Number(payment.amount))
    })

    const byMethod = Array.from(byMethodMap.entries()).map(([method, amount]) => ({ method, amount }))
    
    // For transaction count, we still need unique invoices paid today
    const uniqueInvoiceIds = new Set(payments.map(p => p.invoiceId))
    const transactionCount = uniqueInvoiceIds.size
    const averageTicket = transactionCount > 0 ? totalCollected / transactionCount : 0

    return ok({
      totalCollected,
      transactionCount,
      averageTicket,
      byMethod
    })
  } catch (e) {
    return fail(e)
  }
}

export async function getStaffPerformanceReport() {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    
    // For simplicity, fetching all-time or this month. Let's do this month.
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const invoices = await db.invoice.findMany({
      where: {
        workspaceId,
        createdAt: {
          gte: startOfMonth
        },
        status: { in: ["paid", "partially_paid", "finalized"] }
      },
      include: {
        items: true,
        tipAllocations: true
      }
    })

    const staffMap = new Map<string, { name: string, serviceCount: number, revenue: number, tips: number, commission: number }>()

    // Preload staff to get names
    const staffMembers = await db.teamMember.findMany({ where: { workspaceId } })
    const nameMap = new Map(staffMembers.map(s => [s.id, s.fullName]))

    invoices.forEach(inv => {
      inv.items.forEach(item => {
        if (item.soldByStaffId) {
          const s = staffMap.get(item.soldByStaffId) || { 
            name: nameMap.get(item.soldByStaffId) || "Unknown", 
            serviceCount: 0, 
            revenue: 0, 
            tips: 0, 
            commission: 0 
          }
          if (item.itemType === "service") {
            s.serviceCount += item.quantity
          }
          s.revenue += Number(item.totalPrice)
          staffMap.set(item.soldByStaffId, s)
        }
      })
      
      inv.tipAllocations.forEach(tip => {
        const s = staffMap.get(tip.staffId) || { 
          name: nameMap.get(tip.staffId) || "Unknown", 
          serviceCount: 0, 
          revenue: 0, 
          tips: 0, 
          commission: 0 
        }
        s.tips += Number(tip.amount)
        staffMap.set(tip.staffId, s)
      })
    })

    // Fetch commissions for this month
    const commissions = await db.commissionLedger.findMany({
      where: {
        workspaceId,
        createdAt: { gte: startOfMonth },
        status: { in: ["pending", "paid"] }
      }
    })

    commissions.forEach(comm => {
      const s = staffMap.get(comm.staffId) || { 
        name: nameMap.get(comm.staffId) || "Unknown", 
        serviceCount: 0, 
        revenue: 0, 
        tips: 0, 
        commission: 0 
      }
      s.commission += Number(comm.amount)
      staffMap.set(comm.staffId, s)
    })

    const performance = Array.from(staffMap.entries()).map(([id, data]) => ({
      id,
      ...data
    })).sort((a, b) => b.revenue - a.revenue)

    return ok({ performance })
  } catch (e) {
    return fail(e)
  }
}

export async function getTaxSummaryReport() {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const invoices = await db.invoice.findMany({
      where: {
        workspaceId,
        finalizedAt: { gte: startOfMonth },
        status: { in: ["paid", "partially_paid", "finalized"] }
      }
    })

    let totalTaxable = 0
    let totalTax = 0

    invoices.forEach(inv => {
      totalTaxable += (Number(inv.subtotal) - Number(inv.discountAmount))
      totalTax += Number(inv.taxAmount)
    })

    // For India GST assumption (18% = 9% CGST + 9% SGST)
    const cgst = totalTax / 2
    const sgst = totalTax / 2
    const igst = 0

    return ok({
      totalTaxable,
      totalTax,
      cgst,
      sgst,
      igst
    })
  } catch (e) {
    return fail(e)
  }
}
