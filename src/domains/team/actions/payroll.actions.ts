"use server"

// AdoreU — Shift, Timesheet & PayRun Server Actions
// Full CRUD for staff scheduling, time tracking, and payroll.

import { db as prisma } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, format } from "date-fns"
import { requireCapability } from "@/lib/capability"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { z } from "zod"

// ─── SHIFTS ─────────────────────────────────────────

export async function listShiftsAction(filters: { startDate?: string; endDate?: string; staffId?: string }) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:shift.view" })

    const where: any = { workspaceId: session.workspace.id }
    if (filters.staffId) where.teamMemberId = filters.staffId
    if (filters.startDate || filters.endDate) {
      where.date = {}
      if (filters.startDate) where.date.gte = new Date(filters.startDate)
      if (filters.endDate) where.date.lte = new Date(filters.endDate)
    }

    const shifts = await prisma.shift.findMany({
      where,
      include: { teamMember: { select: { id: true, fullName: true, avatarUrl: true, roleId: true, roleLegacy: true } } },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    })
    return ok(serializeClient(shifts))
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}

const createShiftSchema = z.object({
  teamMemberId: z.string().min(1),
  date: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  breakMinutes: z.number().optional(),
  shiftType: z.string().optional(),
  notes: z.string().optional()
})

export async function createShiftAction(data: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:shift.edit" })

    const parsed = createShiftSchema.parse(data)

    const shift = await prisma.shift.create({
      data: {
        workspaceId: session.workspace.id,
        teamMemberId: parsed.teamMemberId,
        date: new Date(parsed.date),
        startTime: new Date(`${parsed.date}T${parsed.startTime}`),
        endTime: new Date(`${parsed.date}T${parsed.endTime}`),
        breakMinutes: parsed.breakMinutes || 0,
        shiftType: parsed.shiftType || "regular",
        notes: parsed.notes,
        
      },
    })
    return ok(serializeClient(shift))
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}

export async function deleteShiftAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:shift.delete" })
    const shift = await prisma.shift.findFirst({ where: { id, workspaceId: session.workspace.id } })
    if (!shift) return fail(new Error("Shift not found"))
    await prisma.shift.delete({ where: { id } })
    return ok(true)
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}

// ─── TIMESHEETS ─────────────────────────────────────

export async function listTimesheetsAction(filters: { startDate?: string; endDate?: string; staffId?: string; status?: string }) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:timesheet.view" })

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
      include: { teamMember: { select: { id: true, fullName: true, avatarUrl: true, roleId: true, roleLegacy: true } } },
      orderBy: [{ date: "desc" }, { clockIn: "desc" }],
    })
    return ok(serializeClient(timesheets))
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}

export async function clockInAction(teamMemberId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:timesheet.edit" })

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const existing = await prisma.timesheet.findFirst({
      where: { workspaceId: session.workspace.id, teamMemberId, date: today, clockOut: null },
    })
    if (existing) return fail(new Error("Already clocked in"))

    const ts = await prisma.timesheet.create({
      data: {
        workspaceId: session.workspace.id,
        teamMemberId,
        date: today,
        clockIn: new Date(),
      },
    })
    return ok(serializeClient(ts))
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}

export async function clockOutAction(timesheetId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:timesheet.edit" })

    const ts = await prisma.timesheet.findFirst({
      where: { id: timesheetId, workspaceId: session.workspace.id },
    })
    if (!ts || !ts.clockIn) return fail(new Error("Invalid timesheet"))

    const clockOut = new Date()
    const totalMinutes = Math.round((clockOut.getTime() - ts.clockIn.getTime()) / 60000) - ts.breakMinutes

    const updated = await prisma.timesheet.update({
      where: { id: timesheetId },
      data: { clockOut, totalMinutes, status: "pending" },
    })
    return ok(serializeClient(updated))
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}

export async function approveTimesheetAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:timesheet.approve" })
    const updated = await prisma.timesheet.update({
      where: { id, workspaceId: session.workspace.id },
      data: { status: "approved", approvedBy: session.user.id },
    })
    return ok(serializeClient(updated))
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}

// ─── PAY RUNS ───────────────────────────────────────

export async function listPayRunsAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:payroll.view" })

    const payRuns = await prisma.payRun.findMany({
      where: { workspaceId: session.workspace.id },
      include: { _count: { select: { lineItems: true } } },
      orderBy: { periodStart: "desc" },
    })
    return ok(serializeClient(payRuns))
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}

const createPayRunSchema = z.object({
  periodStart: z.string().min(1),
  periodEnd: z.string().min(1)
})

export async function createPayRunAction(data: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:payroll.edit" })
    
    const parsed = createPayRunSchema.parse(data)

    // Get all staff with approved timesheets in the period
    const timesheets = await prisma.timesheet.findMany({
      where: {
        workspaceId: session.workspace.id,
        status: "approved",
        date: { gte: new Date(parsed.periodStart), lte: new Date(parsed.periodEnd) },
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
        createdAt: { gte: new Date(parsed.periodStart), lte: new Date(parsed.periodEnd) },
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
          createdAt: { gte: new Date(parsed.periodStart), lte: new Date(parsed.periodEnd) },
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
        periodStart: new Date(parsed.periodStart),
        periodEnd: new Date(parsed.periodEnd),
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

    return ok(serializeClient(payRun))
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}

export async function approvePayRunAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:payroll.approve" })
    const updated = await prisma.payRun.update({
      where: { id, workspaceId: session.workspace.id },
      data: { status: "approved", approvedBy: session.user.id },
    })
    return ok(serializeClient(updated))
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}

export async function markPayRunPaidAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:payroll.approve" })
    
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

    return ok(serializeClient(updated))
  } catch (e: any) {
    return fail(new Error(e.message))
  }
}
