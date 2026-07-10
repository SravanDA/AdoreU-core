"use server"

import { ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { nanoid } from "nanoid"
import { requireCapability } from "@/lib/capability"
import { serializeClient } from "@/lib/serialize"

export type GiftVoucherSummary = {
  id: string
  code: string
  purchaserName: string | null
  purchaserId: string | null
  initialValue: number
  remainingValue: number
  status: string
  expiresAt: string | null
  createdAt: string
  redemptionCount: number
}

export async function listGiftVouchersAction(filters?: {
  status?: string
  search?: string
}) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    const where: any = { workspaceId }

    if (filters?.status && filters.status !== "all") {
      where.status = filters.status
    }

    const vouchers = await db.giftVoucher.findMany({
      where,
      include: {
        purchaser: { select: { id: true, fullName: true } },
        payments: { select: { id: true } }
      },
      orderBy: { createdAt: "desc" }
    })

    let result: GiftVoucherSummary[] = vouchers.map(v => ({
      id: v.id,
      code: v.code,
      purchaserName: v.purchaser?.fullName || null,
      purchaserId: v.purchaserId,
      initialValue: Number(v.initialValue),
      remainingValue: Number(v.remainingValue),
      status: v.status,
      expiresAt: v.expiresAt?.toISOString() || null,
      createdAt: v.createdAt.toISOString(),
      redemptionCount: v.payments.length
    }))

    if (filters?.search) {
      const q = filters.search.toLowerCase()
      result = result.filter(v =>
        v.code.toLowerCase().includes(q) ||
        v.purchaserName?.toLowerCase().includes(q)
      )
    }

    // Summary stats
    const totalIssued = result.length
    const totalValue = result.reduce((sum, v) => sum + v.initialValue, 0)
    const totalOutstanding = result.reduce((sum, v) => sum + v.remainingValue, 0)
    const activeCount = result.filter(v => v.status === "purchased" || v.status === "partially_redeemed").length

    return ok({
      vouchers: result,
      summary: { totalIssued, totalValue, totalOutstanding, activeCount }
    })
  } catch (e) {
    return fail(e)
  }
}

export async function createGiftVoucherAction(input: {
  value: number
  purchaserId?: string
  expiresAt?: string
  customCode?: string
}) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:voucher.create" })
    const workspaceId = session.workspace.id

    const code = input.customCode?.toUpperCase().replace(/\s/g, "") || `GV-${nanoid(8).toUpperCase()}`

    // Check code uniqueness
    const existing = await db.giftVoucher.findUnique({ where: { code } })
    if (existing) {
      return fail(new Error("A voucher with this code already exists"))
    }

    const voucher = await db.giftVoucher.create({
      data: {
        workspaceId,
        code,
        initialValue: input.value,
        remainingValue: input.value,
        purchaserId: input.purchaserId || null,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
        status: "purchased"
      }
    })

    return ok(serializeClient(voucher))
  } catch (e) {
    return fail(e)
  }
}

export async function voidGiftVoucherAction(voucherId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:voucher.void" })
    const workspaceId = session.workspace.id

    const voucher = await db.giftVoucher.findFirst({
      where: { id: voucherId, workspaceId }
    })

    if (!voucher) return fail(new Error("Voucher not found"))
    if (voucher.status === "exhausted") return fail(new Error("Cannot void an exhausted voucher"))

    await db.giftVoucher.update({
      where: { id: voucherId },
      data: { status: "expired", remainingValue: 0 }
    })

    return ok({ success: true })
  } catch (e) {
    return fail(e)
  }
}

export async function lookupVoucherAction(code: string) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    const voucher = await db.giftVoucher.findFirst({
      where: { code: code.toUpperCase(), workspaceId },
      include: {
        purchaser: { select: { fullName: true } },
        payments: {
          select: { id: true, amount: true, createdAt: true },
          orderBy: { createdAt: "desc" },
          take: 10
        }
      }
    })

    if (!voucher) return fail(new Error("Voucher not found"))

    return ok({
      id: voucher.id,
      code: voucher.code,
      purchaserName: voucher.purchaser?.fullName || null,
      initialValue: Number(voucher.initialValue),
      remainingValue: Number(voucher.remainingValue),
      status: voucher.status,
      expiresAt: voucher.expiresAt?.toISOString() || null,
      createdAt: voucher.createdAt.toISOString(),
      redemptions: voucher.payments.map(p => ({
        amount: Number(p.amount),
        date: p.createdAt.toISOString()
      }))
    })
  } catch (e) {
    return fail(e)
  }
}
