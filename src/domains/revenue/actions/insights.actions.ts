"use server"

import { ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"

export type PerformanceInsightsData = {
  period: string
  totalSales: number
  previousPeriodSales: number
  changePercent: number
  appointmentCount: number
  completedCount: number
  cancelledCount: number
  noShowCount: number
  completionRate: number
  averageSale: number
  previousAverageSale: number
  salesByChannel: { channel: string; amount: number; changePercent: number }[]
  salesByMethod: { method: string; amount: number }[]
  topServices: { name: string; count: number; revenue: number }[]
  topStaff: { name: string; revenue: number; serviceCount: number }[]
}

function getDateRange(period: "yesterday" | "today" | "week" | "month"): {
  start: Date
  end: Date
  prevStart: Date
  prevEnd: Date
  label: string
} {
  const now = new Date()
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)

  switch (period) {
    case "yesterday": {
      const start = new Date(today)
      start.setDate(start.getDate() - 1)
      const end = new Date(today)
      const prevStart = new Date(start)
      prevStart.setDate(prevStart.getDate() - 7) // Same day last week
      const prevEnd = new Date(end)
      prevEnd.setDate(prevEnd.getDate() - 7)
      return { start, end, prevStart, prevEnd, label: "Yesterday" }
    }
    case "today": {
      const start = new Date(today)
      const end = new Date(now)
      const prevStart = new Date(start)
      prevStart.setDate(prevStart.getDate() - 7)
      const prevEnd = new Date(end)
      prevEnd.setDate(prevEnd.getDate() - 7)
      return { start, end, prevStart, prevEnd, label: "Today" }
    }
    case "week": {
      const start = new Date(today)
      start.setDate(start.getDate() - 7)
      const end = new Date(now)
      const prevStart = new Date(start)
      prevStart.setDate(prevStart.getDate() - 7)
      const prevEnd = new Date(start)
      return { start, end, prevStart, prevEnd, label: "Last 7 days" }
    }
    case "month": {
      const start = new Date(today)
      start.setDate(1)
      const end = new Date(now)
      const prevStart = new Date(start)
      prevStart.setMonth(prevStart.getMonth() - 1)
      const prevEnd = new Date(start)
      return { start, end, prevStart, prevEnd, label: "This month" }
    }
  }
}

export async function getPerformanceInsights(period: "yesterday" | "today" | "week" | "month" = "yesterday") {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const { start, end, prevStart, prevEnd, label } = getDateRange(period)

    // Current period invoices
    const invoices = await db.invoice.findMany({
      where: {
        workspaceId,
        createdAt: { gte: start, lt: end },
        status: { in: ["paid", "partially_paid", "finalized"] }
      },
      include: {
        payments: true,
        items: true
      }
    })

    // Previous period invoices for comparison
    const prevInvoices = await db.invoice.findMany({
      where: {
        workspaceId,
        createdAt: { gte: prevStart, lt: prevEnd },
        status: { in: ["paid", "partially_paid", "finalized"] }
      },
      include: { payments: true }
    })

    // Current period appointments
    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: start, lt: end }
      }
    })

    // Current period payments
    const payments = await db.payment.findMany({
      where: {
        workspaceId,
        createdAt: { gte: start, lt: end }
      }
    })

    // Previous period payments for comparison
    const prevPayments = await db.payment.findMany({
      where: {
        workspaceId,
        createdAt: { gte: prevStart, lt: prevEnd }
      }
    })

    // Calculate current totals
    let totalSales = 0
    const byMethodMap = new Map<string, number>()

    payments.forEach(payment => {
      totalSales += Number(payment.amount)
      const current = byMethodMap.get(payment.method) || 0
      byMethodMap.set(payment.method, current + Number(payment.amount))
    })

    // Previous period total
    let previousPeriodSales = 0
    prevPayments.forEach(payment => {
      previousPeriodSales += Number(payment.amount)
    })

    const changePercent = previousPeriodSales > 0
      ? ((totalSales - previousPeriodSales) / previousPeriodSales) * 100
      : 0

    // Appointment stats
    const completedCount = appointments.filter(a => a.status === "completed").length
    const cancelledCount = appointments.filter(a => a.status === "cancelled").length
    const noShowCount = appointments.filter(a => a.status === "no_show").length
    const appointmentCount = appointments.length
    const completionRate = appointmentCount > 0 ? (completedCount / appointmentCount) * 100 : 0

    // Average sale
    const averageSale = invoices.length > 0 ? totalSales / invoices.length : 0
    const previousAverageSale = prevInvoices.length > 0 ? previousPeriodSales / prevInvoices.length : 0

    // Sales by channel (group by source field or default to "Offline")
    const channelMap = new Map<string, number>()
    invoices.forEach(inv => {
      const channel = (inv as any).source || "Offline"
      channelMap.set(channel, (channelMap.get(channel) || 0) + Number(inv.totalAmount))
    })

    const prevChannelMap = new Map<string, number>()
    prevInvoices.forEach(inv => {
      const channel = (inv as any).source || "Offline"
      prevChannelMap.set(channel, (prevChannelMap.get(channel) || 0) + Number(inv.totalAmount))
    })

    // Default channels
    const defaultChannels = ["Offline", "Online Booking", "Walk-in"]
    const allChannels = new Set([...channelMap.keys(), ...prevChannelMap.keys(), ...defaultChannels])
    const salesByChannel = Array.from(allChannels).map(channel => {
      const current = channelMap.get(channel) || 0
      const prev = prevChannelMap.get(channel) || 0
      return {
        channel,
        amount: current,
        changePercent: prev > 0 ? ((current - prev) / prev) * 100 : 0
      }
    }).sort((a, b) => b.amount - a.amount)

    // Top services
    const serviceMap = new Map<string, { count: number; revenue: number }>()
    invoices.forEach(inv => {
      inv.items.forEach(item => {
        if (item.itemType === "service") {
          const s = serviceMap.get(item.itemName) || { count: 0, revenue: 0 }
          s.count += item.quantity
          s.revenue += Number(item.totalPrice)
          serviceMap.set(item.itemName, s)
        }
      })
    })
    const topServices = Array.from(serviceMap.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    // Top Team Member
    const staffMembers = await db.teamMember.findMany({ where: { workspaceId } })
    const nameMap = new Map(staffMembers.map(s => [s.id, s.fullName]))

    const staffRevMap = new Map<string, { revenue: number; serviceCount: number }>()
    invoices.forEach(inv => {
      inv.items.forEach(item => {
        if (item.soldByStaffId) {
          const s = staffRevMap.get(item.soldByStaffId) || { revenue: 0, serviceCount: 0 }
          s.revenue += Number(item.totalPrice)
          if (item.itemType === "service") s.serviceCount += item.quantity
          staffRevMap.set(item.soldByStaffId, s)
        }
      })
    })
    const topStaff = Array.from(staffRevMap.entries())
      .map(([id, data]) => ({ name: nameMap.get(id) || "Unknown", ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    return ok({
      period: label,
      totalSales,
      previousPeriodSales,
      changePercent,
      appointmentCount,
      completedCount,
      cancelledCount,
      noShowCount,
      completionRate,
      averageSale,
      previousAverageSale,
      salesByChannel,
      salesByMethod: Array.from(byMethodMap.entries()).map(([method, amount]) => ({ method, amount })),
      topServices,
      topStaff
    } satisfies PerformanceInsightsData)
  } catch (e) {
    return fail(e)
  }
}
