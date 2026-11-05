"use server"

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { ok, fail } from "@/lib/action-result"
import { requireCapability } from "@/lib/capability"
import { serializeClient } from "@/lib/serialize"

export async function recordOpeningFloatAction(input: { amount: number; note?: string }) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    await requireCapability({ workspaceId, userId: session.user.id, capabilityCode: "revenue:record_payment" })

    if (input.amount < 0) {
      return fail(new Error("Opening float amount cannot be negative"))
    }

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const todayEnd = new Date()
    todayEnd.setHours(23, 59, 59, 999)

    // Check if opening float already exists today
    const existing = await db.expense.findFirst({
      where: {
        workspaceId,
        category: "opening_float",
        date: { gte: todayStart, lt: todayEnd }
      }
    })

    let record
    if (existing) {
      record = await db.expense.update({
        where: { id: existing.id },
        data: {
          amount: input.amount,
          description: input.note || "Opening Cash Float",
          performedBy: session.user.id,
          date: new Date()
        }
      })
    } else {
      record = await db.expense.create({
        data: {
          workspaceId,
          amount: input.amount,
          category: "opening_float",
          description: input.note || "Opening Cash Float",
          performedBy: session.user.id,
          date: new Date()
        }
      })
    }

    return ok(serializeClient(record))
  } catch (e: any) {
    return fail(e)
  }
}

export async function recordPettyCashPayoutAction(input: { amount: number; category: string; description: string }) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    await requireCapability({ workspaceId, userId: session.user.id, capabilityCode: "revenue:record_payment" })

    if (input.amount <= 0) {
      return fail(new Error("Payout amount must be greater than zero"))
    }

    const record = await db.expense.create({
      data: {
        workspaceId,
        amount: input.amount,
        category: input.category || "petty_cash",
        description: input.description,
        performedBy: session.user.id,
        date: new Date()
      }
    })

    return ok(serializeClient(record))
  } catch (e: any) {
    return fail(e)
  }
}

export async function recordCashDropAction(input: { amount: number; note?: string }) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    await requireCapability({ workspaceId, userId: session.user.id, capabilityCode: "revenue:record_payment" })

    if (input.amount <= 0) {
      return fail(new Error("Cash drop amount must be greater than zero"))
    }

    const record = await db.expense.create({
      data: {
        workspaceId,
        amount: input.amount,
        category: "cash_drop",
        description: input.note || "Mid-day safe cash drop",
        performedBy: session.user.id,
        date: new Date()
      }
    })

    return ok(serializeClient(record))
  } catch (e: any) {
    return fail(e)
  }
}

export async function getCashDrawerStatusAction() {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date()
    end.setHours(23, 59, 59, 999)

    // 1. Opening float
    const floatRecord = await db.expense.findFirst({
      where: {
        workspaceId,
        category: "opening_float",
        date: { gte: start, lt: end }
      }
    })
    const openingFloat = Number(floatRecord?.amount || 0)

    // 2. Cash payments collected today
    const cashInAgg = await db.payment.aggregate({
      where: {
        workspaceId,
        method: "cash",
        status: "completed",
        receivedAt: { gte: start, lt: end }
      },
      _sum: { amount: true }
    })
    const totalCashIn = Number(cashInAgg._sum.amount || 0)

    // 3. Petty cash & cash drops (expenses excluding opening float)
    const payouts = await db.expense.findMany({
      where: {
        workspaceId,
        category: { not: "opening_float" },
        date: { gte: start, lt: end }
      },
      orderBy: { createdAt: "desc" }
    })
    const totalPayouts = payouts.reduce((sum, p) => sum + Number(p.amount), 0)

    // 4. Expected cash in drawer
    const expectedCashInDrawer = openingFloat + totalCashIn - totalPayouts

    return ok({
      date: start.toISOString(),
      hasOpeningFloat: !!floatRecord,
      openingFloat,
      totalCashIn,
      totalPayouts,
      expectedCashInDrawer,
      payouts: payouts.map(p => ({
        id: p.id,
        amount: Number(p.amount),
        category: p.category,
        description: p.description,
        time: p.date.toISOString()
      }))
    })
  } catch (e: any) {
    return fail(e)
  }
}
