// AdoreU — Membership Renewal Service
// Processes daily auto-renewal for CustomerEntitlement records where:
//   1. autoRenew = true
//   2. currentPeriodEnd = today (expiring today)
//   3. status = active
//
// For each eligible entitlement, this service extends the period by the blueprint's
// validityDays or billingCycle equivalent.
//
// NOTE: Payment collection is not yet automated (payment gateway not integrated).
// This service extends the period and logs an EntitlementEvent for billing.
// When Razorpay / Stripe is integrated, this is where the charge would be triggered.

import { db } from "@/lib/db"
import { logger } from "@/lib/logger"
import { addDays, startOfDay, endOfDay } from "date-fns"

interface RenewalResult {
  successful: number
  failed: number
  skipped: number
  details: Array<{ entitlementId: string; status: "renewed" | "failed" | "skipped"; reason?: string }>
}

function billingCycleToDays(cycle: string | null, fallbackDays: number | null): number {
  if (fallbackDays && fallbackDays > 0) return fallbackDays
  if (!cycle) return 30 // default monthly
  switch (cycle.toLowerCase()) {
    case "weekly": return 7
    case "monthly": return 30
    case "quarterly": return 90
    case "half_yearly": return 180
    case "yearly": return 365
    default: return 30
  }
}

export const membershipRenewalService = {
  async processDailyRenewals(): Promise<RenewalResult> {
    const result: RenewalResult = { successful: 0, failed: 0, skipped: 0, details: [] }

    const today = new Date()
    const todayStart = startOfDay(today)
    const todayEnd = endOfDay(today)

    // Find all auto-renew entitlements expiring today across all workspaces
    const expiringToday = await db.customerEntitlement.findMany({
      where: {
        autoRenew: true,
        status: "active",
        currentPeriodEnd: { gte: todayStart, lte: todayEnd },
      },
      include: {
        blueprint: {
          select: {
            id: true,
            name: true,
            price: true,
            billingCycle: true,
            validityDays: true,
            isActive: true,
          },
        },
        owner: {
          select: { id: true, fullName: true },
        },
      },
    })

    logger.info("[MembershipRenewal] Processing renewals", { count: expiringToday.length })

    for (const entitlement of expiringToday) {
      try {
        // Skip if blueprint is no longer active
        if (!entitlement.blueprint.isActive) {
          result.skipped++
          result.details.push({
            entitlementId: entitlement.id,
            status: "skipped",
            reason: "Blueprint is inactive",
          })
          continue
        }

        const renewalDays = billingCycleToDays(
          entitlement.blueprint.billingCycle,
          entitlement.blueprint.validityDays
        )

        const newPeriodStart = new Date(entitlement.currentPeriodEnd)
        newPeriodStart.setDate(newPeriodStart.getDate() + 1)
        const newPeriodEnd = addDays(newPeriodStart, renewalDays - 1)

        // Extend the period inside a transaction — atomic
        await db.$transaction(async (tx) => {
          await tx.customerEntitlement.update({
            where: { id: entitlement.id },
            data: {
              currentPeriodStart: newPeriodStart,
              currentPeriodEnd: newPeriodEnd,
              updatedAt: new Date(),
            },
          })

          // Log the renewal event for audit and billing reconciliation
          await tx.entitlementEvent.create({
            data: {
              entitlementId: entitlement.id,
              eventType: "renewed",
              description: `Auto-renewed for ${renewalDays} days. New period: ${newPeriodStart.toISOString().slice(0, 10)} → ${newPeriodEnd.toISOString().slice(0, 10)}. Amount due: ₹${entitlement.blueprint.price} (payment collection pending gateway integration).`,
            },
          })
        })

        result.successful++
        result.details.push({ entitlementId: entitlement.id, status: "renewed" })

        logger.info("[MembershipRenewal] Renewed entitlement", {
          entitlementId: entitlement.id,
          workspaceId: entitlement.workspaceId,
          customer: entitlement.owner.fullName,
          blueprint: entitlement.blueprint.name,
          newPeriodEnd: newPeriodEnd.toISOString().slice(0, 10),
        })
      } catch (err: any) {
        result.failed++
        result.details.push({
          entitlementId: entitlement.id,
          status: "failed",
          reason: err?.message ?? "Unknown error",
        })
        logger.error("[MembershipRenewal] Failed to renew entitlement", err, {
          entitlementId: entitlement.id,
          workspaceId: entitlement.workspaceId,
        })
      }
    }

    logger.info("[MembershipRenewal] Completed", {
      successful: result.successful,
      failed: result.failed,
      skipped: result.skipped,
    })

    return result
  },
}
