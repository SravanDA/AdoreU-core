"use server"

// AdoreU — Shift, Timesheet & PayRun Server Actions
// Full CRUD for staff scheduling, time tracking, and payroll.

import { db as prisma } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, format } from "date-fns"

// ─── SHIFTS ─────────────────────────────────────────

export async function listShiftsAction(filters: { startDate?: string; endDate?: string; staffId?: string }) {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }

    const where: any = { workspaceId: session.workspace.id }
    if (filters.staffId) where.teamMemberId = filters.staffId
    if (filters.startDate || filters.endDate) {
      where.date = {}
      if (filters.startDate) where.date.gte = new Date(filters.startDate)
      if (filters.endDate) where.date.lte = new Date(filters.endDate)
    }

    const shifts = await prisma.shift.findMany({
      where,
      include: { teamMember: { select: { id: true, fullName: true, avatarUrl: true, role: true } } },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    })
    return { success: true, data: shifts }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

export async function createShiftAction(data: {
  teamMemberId: string
  date: string
  startTime: string
  endTime: string
  breakMinutes?: number
  shiftType?: string
  notes?: string
}) {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }

    const shift = await prisma.shift.create({
      data: {
        workspaceId: session.workspace.id,
        teamMemberId: data.teamMemberId,
        date: new Date(data.date),
        startTime: new Date(`${data.date}T${data.startTime}`),
        endTime: new Date(`${data.date}T${data.endTime}`),
        breakMinutes: data.breakMinutes || 0,
        shiftType: data.shiftType || "regular",
        notes: data.notes,
      },
    })
    return { success: true, data: shift }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

export async function deleteShiftAction(id: string) {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }
    const shift = await prisma.shift.findFirst({ where: { id, workspaceId: session.workspace.id } })
    if (!shift) return { success: false, error: "Shift not found" }
    await prisma.shift.delete({ where: { id } })
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

// ─── TIMESHEETS ─────────────────────────────────────

export async function listTimesheetsAction(filters: { startDate?: string; endDate?: string; staffId?: string; status?: string }) {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }

    const where: any = { workspaceId: session.workspace.id }
    if (filters.staffId) where.teamMemberId = filters.staffId
    if (filters.status && filters.status !== "all") where.status = filters.status
    if (filters.startDate || filters.endDate) {
      where.date = {}
      if (filters.startDate) where.date.gte = new Date(filters.startDate)
      if (filters.endDate) where.date.lte = new Date(filters.endDate)
    }

    const timesheets = await prisma.timesheet.findMany({
      where,
      include: { teamMember: { select: { id: true, fullName: true, avatarUrl: true, role: true } } },
      orderBy: [{ date: "desc" }, { clockIn: "desc" }],
    })
    return { success: true, data: timesheets }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

export async function clockInAction(teamMemberId: string) {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const existing = await prisma.timesheet.findFirst({
      where: { workspaceId: session.workspace.id, teamMemberId, date: today, clockOut: null },
    })
    if (existing) return { success: false, error: "Already clocked in" }

    const ts = await prisma.timesheet.create({
      data: {
        workspaceId: session.workspace.id,
        teamMemberId,
        date: today,
        clockIn: new Date(),
      },
    })
    return { success: true, data: ts }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

export async function clockOutAction(timesheetId: string) {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }

    const ts = await prisma.timesheet.findFirst({
      where: { id: timesheetId, workspaceId: session.workspace.id },
    })
    if (!ts || !ts.clockIn) return { success: false, error: "Invalid timesheet" }

    const clockOut = new Date()
    const totalMinutes = Math.round((clockOut.getTime() - ts.clockIn.getTime()) / 60000) - ts.breakMinutes

    const updated = await prisma.timesheet.update({
      where: { id: timesheetId },
      data: { clockOut, totalMinutes, status: "pending" },
    })
    return { success: true, data: updated }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

export async function approveTimesheetAction(id: string) {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }
    const updated = await prisma.timesheet.update({
      where: { id, workspaceId: session.workspace.id },
      data: { status: "approved", approvedBy: session.user.id },
    })
    return { success: true, data: updated }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

// ─── PAY RUNS ───────────────────────────────────────

export async function listPayRunsAction() {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }

    const payRuns = await prisma.payRun.findMany({
      where: { workspaceId: session.workspace.id },
      include: { _count: { select: { lineItems: true } } },
      orderBy: { periodStart: "desc" },
    })
    return { success: true, data: payRuns }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

export async function createPayRunAction(data: { periodStart: string; periodEnd: string }) {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }

    // Get all staff with approved timesheets in the period
    const timesheets = await prisma.timesheet.findMany({
      where: {
        workspaceId: session.workspace.id,
        status: "approved",
        date: { gte: new Date(data.periodStart), lte: new Date(data.periodEnd) },
      },
      include: { teamMember: true },
    })

    // Group by staff
    const staffMap = new Map<string, { totalMinutes: number; overtimeMinutes: number; member: any }>()
    timesheets.forEach(ts => {
      const existing = staffMap.get(ts.teamMemberId) || { totalMinutes: 0, overtimeMinutes: 0, member: ts.teamMember }
      existing.totalMinutes += ts.totalMinutes || 0
      existing.overtimeMinutes += ts.overtimeMinutes || 0
      staffMap.set(ts.teamMemberId, existing)
    })

    // Get commissions for the period
    const commissions = await prisma.commissionLedger.findMany({
      where: {
        workspaceId: session.workspace.id,
        status: "pending",
        createdAt: { gte: new Date(data.periodStart), lte: new Date(data.periodEnd) },
      },
    })

    const commByStaff = new Map<string, number>()
    commissions.forEach(c => {
      commByStaff.set(c.staffId, (commByStaff.get(c.staffId) || 0) + Number(c.amount))
      if (!staffMap.has(c.staffId)) {
        staffMap.set(c.staffId, { totalMinutes: 0, overtimeMinutes: 0, member: null })
      }
    })

    // Get tips
    const tips = await prisma.tipAllocation.findMany({
      where: {
        workspaceId: session.workspace.id,
        invoice: {
          createdAt: { gte: new Date(data.periodStart), lte: new Date(data.periodEnd) },
        },
      },
    })

    const tipsByStaff = new Map<string, number>()
    tips.forEach(t => {
      tipsByStaff.set(t.staffId, (tipsByStaff.get(t.staffId) || 0) + Number(t.amount))
      if (!staffMap.has(t.staffId)) {
        staffMap.set(t.staffId, { totalMinutes: 0, overtimeMinutes: 0, member: null })
      }
    })

    let totalGross = 0, totalNet = 0, totalComm = 0, totalTips = 0

    const payRun = await prisma.payRun.create({
      data: {
        workspaceId: session.workspace.id,
        periodStart: new Date(data.periodStart),
        periodEnd: new Date(data.periodEnd),
        status: "draft",
        lineItems: {
          create: Array.from(staffMap.entries()).map(([staffId, info]) => {
            const hoursWorked = Math.round(info.totalMinutes / 60 * 100) / 100
            const overtimeHours = Math.round(info.overtimeMinutes / 60 * 100) / 100
            const comm = commByStaff.get(staffId) || 0
            const tip = tipsByStaff.get(staffId) || 0
            const net = comm + tip
            totalGross += net
            totalNet += net
            totalComm += comm
            totalTips += tip
            return {
              teamMemberId: staffId,
              hoursWorked,
              overtimeHours,
              commissions: comm,
              tips: tip,
              netPay: net,
            }
          }),
        },
        totalGrossPay: totalGross,
        totalNetPay: totalNet,
        totalCommissions: totalComm,
        totalTips: totalTips,
      },
      include: { lineItems: { include: { teamMember: { select: { id: true, fullName: true } } } } },
    })

    return { success: true, data: payRun }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

export async function approvePayRunAction(id: string) {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }
    const updated = await prisma.payRun.update({
      where: { id, workspaceId: session.workspace.id },
      data: { status: "approved", approvedBy: session.user.id },
    })
    return { success: true, data: updated }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

export async function markPayRunPaidAction(id: string) {
  try {
    const session = await loadSession()
    if (!session) return { success: false, error: "Unauthorized" }
    
    // Run all state transitions in a transaction to prevent double payments
    const updated = await prisma.$transaction(async (tx) => {
      const payRun = await tx.payRun.findUnique({
        where: { id, workspaceId: session.workspace.id }
      })
      if (!payRun) throw new Error("PayRun not found")

      // 1. Mark the PayRun itself as paid
      const pr = await tx.payRun.update({
        where: { id },
        data: { status: "paid", processedAt: new Date() },
      })

      // 2. Sync underlying Timesheets
      await tx.timesheet.updateMany({
        where: {
          workspaceId: session.workspace.id,
          status: "approved",
          date: { gte: payRun.periodStart, lte: payRun.periodEnd }
        },
        data: { status: "paid" }
      })

      // 3. Sync underlying Commissions
      await tx.commissionLedger.updateMany({
        where: {
          workspaceId: session.workspace.id,
          status: "pending",
          createdAt: { gte: payRun.periodStart, lte: payRun.periodEnd }
        },
        data: { status: "paid" }
      })

      return pr
    })

    return { success: true, data: updated }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}
