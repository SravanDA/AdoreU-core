"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { serializeClient } from "@/lib/serialize"
import { subDays, startOfDay, endOfDay, startOfMonth, subMonths, format } from "date-fns"

/**
 * Get 7-day sales + appointment time series for the dashboard chart.
 * Returns daily totals for revenue and appointment count.
 */
export async function getRecentSalesChartAction() {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const today = new Date()

    const daysPromises = Array.from({ length: 7 }).map(async (_, i) => {
      const date = subDays(today, 6 - i) // 6 to 0
      const dayStart = startOfDay(date)
      const dayEnd = endOfDay(date)

      const [invoices, appointmentCount] = await Promise.all([
        db.invoice.findMany({
          where: {
            workspaceId,
            createdAt: { gte: dayStart, lte: dayEnd },
            status: { in: ["paid", "partially_paid", "finalized"] },
          },
          include: { payments: true },
        }),
        db.appointment.count({
          where: {
            workspaceId,
            startsAt: { gte: dayStart, lte: dayEnd },
          },
        }),
      ])

      let dailySales = 0
      invoices.forEach((inv) => {
        inv.payments.forEach((p) => {
          dailySales += Number(p.amount)
        })
      })

      return {
        date: dayStart.toISOString(),
        label: format(date, "d EEE"),
        sales: dailySales,
        appointments: appointmentCount,
      }
    })

    const days = await Promise.all(daysPromises)

    // Totals for the period
    const totalSales = days.reduce((sum, d) => sum + d.sales, 0)
    const totalAppointments = days.reduce((sum, d) => sum + d.appointments, 0)

    // Calculate appointment value (total sales from appointments only)
    const periodStart = startOfDay(subDays(today, 6))
    const periodEnd = endOfDay(today)
    const appointmentInvoices = await db.invoice.findMany({
      where: {
        workspaceId,
        createdAt: { gte: periodStart, lte: periodEnd },
        status: { in: ["paid", "partially_paid", "finalized"] },
        appointmentId: { not: null },
      },
    })
    const appointmentValue = appointmentInvoices.reduce((sum, inv) => sum + Number(inv.totalAmount), 0)

    return ok(serializeClient({
      days,
      totalSales,
      totalAppointments,
      appointmentValue,
    }))
  } catch (e) {
    return fail(e)
  }
}

/**
 * Get appointment activity feed — chronological list of recent appointments.
 */
export async function getAppointmentActivityAction() {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    const appointments = await db.appointment.findMany({
      where: { workspaceId },
      orderBy: { startsAt: "desc" },
      take: 20,
      include: {
        customer: { select: { id: true, fullName: true } },
        appointmentServices: {
          include: {
            service: { select: { name: true } },
            staff: {
              include: {
                staff: { select: { fullName: true } },
              },
            },
          },
        },
      },
    })

    const feed = appointments.map((appt) => ({
      id: appt.id,
      date: appt.startsAt.toISOString(),
      status: appt.status,
      clientName: appt.customer?.fullName || "Quick Sale",
      isQuickSale: !appt.customerId,
      duration: appt.estimatedDurationMinutes,
      services: appt.appointmentServices.map((as) => ({
        name: as.service.name,
        staffName: as.staff?.[0]?.staff?.fullName || "Unassigned",
      })),
    }))

    return ok(serializeClient(feed))
  } catch (e) {
    return fail(e)
  }
}

/**
 * Get upcoming appointments for today.
 */
export async function getUpcomingAppointmentsAction() {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const now = new Date()
    const dayEnd = endOfDay(now)

    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: now, lte: dayEnd },
        status: { in: ["booked", "confirmed"] },
      },
      orderBy: { startsAt: "asc" },
      take: 10,
      include: {
        customer: { select: { fullName: true } },
        appointmentServices: {
          include: {
            service: { select: { name: true } },
            staff: {
              include: {
                staff: { select: { fullName: true } },
              },
            },
          },
        },
      },
    })

    const upcoming = appointments.map((appt) => ({
      id: appt.id,
      time: format(appt.startsAt, "EEE h:mma"),
      status: appt.status,
      clientName: appt.customer?.fullName || "Quick Sale",
      isQuickSale: !appt.customerId,
      duration: appt.estimatedDurationMinutes,
      serviceName: appt.appointmentServices[0]?.service?.name || "Service",
      staffName: appt.appointmentServices[0]?.staff?.[0]?.staff?.fullName || "Unassigned",
    }))

    return ok(serializeClient(upcoming))
  } catch (e) {
    return fail(e)
  }
}

/**
 * Get top services ranked by booking count — this month vs last month.
 */
export async function getTopServicesAction() {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const now = new Date()
    const thisMonthStart = startOfMonth(now)
    const lastMonthStart = startOfMonth(subMonths(now, 1))
    const lastMonthEnd = startOfMonth(now)

    // This month service counts
    const thisMonthServices = await db.appointmentService.groupBy({
      by: ["serviceId"],
      where: {
        workspaceId,
        appointment: {
          startsAt: { gte: thisMonthStart },
        },
      },
      _count: { serviceId: true },
      orderBy: { _count: { serviceId: "desc" } },
      take: 10,
    })

    // Last month service counts
    const lastMonthServices = await db.appointmentService.groupBy({
      by: ["serviceId"],
      where: {
        workspaceId,
        appointment: {
          startsAt: { gte: lastMonthStart, lt: lastMonthEnd },
        },
      },
      _count: { serviceId: true },
    })

    const lastMonthMap = new Map(
      lastMonthServices.map((s) => [s.serviceId, s._count.serviceId])
    )

    // Get service names
    const serviceIds = thisMonthServices.map((s) => s.serviceId)
    const services = await db.service.findMany({
      where: { id: { in: serviceIds } },
      select: { id: true, name: true },
    })
    const nameMap = new Map(services.map((s) => [s.id, s.name]))

    const topServices = thisMonthServices.map((s) => ({
      id: s.serviceId,
      name: nameMap.get(s.serviceId) || "Unknown Service",
      thisMonth: s._count.serviceId,
      lastMonth: lastMonthMap.get(s.serviceId) || 0,
    }))

    return ok(serializeClient(topServices))
  } catch (e) {
    return fail(e)
  }
}

/**
 * Get top team members ranked by revenue — this month vs last month.
 */
export async function getTopTeamAction() {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const now = new Date()
    const thisMonthStart = startOfMonth(now)
    const lastMonthStart = startOfMonth(subMonths(now, 1))
    const lastMonthEnd = startOfMonth(now)

    // This month: aggregate revenue per Team Member from invoice items
    const thisMonthItems = await db.invoiceItem.findMany({
      where: {
        invoice: {
          workspaceId,
          createdAt: { gte: thisMonthStart },
          status: { in: ["paid", "partially_paid", "finalized"] },
        },
        soldByStaffId: { not: null },
      },
      select: { soldByStaffId: true, totalPrice: true },
    })

    const thisMonthMap = new Map<string, number>()
    thisMonthItems.forEach((item) => {
      const id = item.soldByStaffId!
      thisMonthMap.set(id, (thisMonthMap.get(id) || 0) + Number(item.totalPrice))
    })

    // Last month
    const lastMonthItems = await db.invoiceItem.findMany({
      where: {
        invoice: {
          workspaceId,
          createdAt: { gte: lastMonthStart, lt: lastMonthEnd },
          status: { in: ["paid", "partially_paid", "finalized"] },
        },
        soldByStaffId: { not: null },
      },
      select: { soldByStaffId: true, totalPrice: true },
    })

    const lastMonthRevMap = new Map<string, number>()
    lastMonthItems.forEach((item) => {
      const id = item.soldByStaffId!
      lastMonthRevMap.set(id, (lastMonthRevMap.get(id) || 0) + Number(item.totalPrice))
    })

    // Get staff names
    const staffIds = Array.from(thisMonthMap.keys())
    const staffMembers = await db.teamMember.findMany({
      where: { id: { in: staffIds } },
      select: { id: true, fullName: true },
    })
    const nameMap = new Map(staffMembers.map((s) => [s.id, s.fullName]))

    const topTeam = Array.from(thisMonthMap.entries())
      .map(([id, revenue]) => ({
        id,
        name: nameMap.get(id) || "Unknown",
        thisMonth: revenue,
        lastMonth: lastMonthRevMap.get(id) || 0,
      }))
      .sort((a, b) => b.thisMonth - a.thisMonth)
      .slice(0, 10)

    return ok(serializeClient(topTeam))
  } catch (e) {
    return fail(e)
  }
}
