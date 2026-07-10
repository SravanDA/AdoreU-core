import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { redis } from "@/lib/queue/redis"
import { startOfDay, endOfDay, addDays } from "date-fns"
import { requireCronAuth } from "@/lib/api-auth"
import { logger } from "@/lib/logger"

// HARDENING NOTES:
// 1. All DB queries now scoped per-workspace to prevent cross-tenant data access
// 2. Uses Promise.allSettled — a single failed send does not abort the entire cron
// 3. Redis idempotency guard prevents double-sends if cron fires twice
// 4. Healthcheck.io ping on success for dead-man's switch

export async function GET(req: Request) {
  return handler(req)
}
export async function POST(req: Request) {
  return handler(req)
}

async function handler(req: Request) {
  try {
    const authError = requireCronAuth(req)
    if (authError) return authError

    // Idempotency guard: only run once per calendar day
    const todayKey = `cron:outreach:${new Date().toISOString().slice(0, 10)}`
    const acquired = await redis.set(todayKey, "1", "EX", 82800, "NX")
    if (!acquired) {
      logger.info("[Cron Outreach] Already ran today — skipping")
      return NextResponse.json({ skipped: true, reason: "Already ran today" })
    }

    logger.info("[Cron Outreach] Starting automated outreach triggers...")

    const today = new Date()
    const todayStart = startOfDay(today)
    const todayEnd = endOfDay(today)
    const tomorrowStart = addDays(todayStart, 1)
    const tomorrowEnd = addDays(todayEnd, 1)
    const thirtyDaysAgo = addDays(todayStart, -30)
    const fourteenDaysFromNow = addDays(todayStart, 14)
    const fifteenDaysFromNow = addDays(todayEnd, 14)

    const counters = {
      missedVisits: 0,
      atRiskJourneys: 0,
      expiringMemberships: 0,
      reminders: 0,
      errors: 0,
    }

    // Load all workspaces — process per-tenant to maintain isolation
    const workspaces = await db.workspace.findMany({ select: { id: true } })

    for (const { id: workspaceId } of workspaces) {
      try {
        const { communicationEngine } = await import(
          "@/domains/communication/services/communication.service"
        )

        // ─────────────────────────────────────────
        // 1. Missed Visit Recovery (no-shows today)
        // ─────────────────────────────────────────
        const noShows = await db.appointment.findMany({
          where: {
            workspaceId, // ← tenant-scoped
            status: "no_show",
            startsAt: { gte: todayStart, lte: todayEnd },
          },
          select: { id: true, customerId: true, workspaceId: true },
        })

        const noShowResults = await Promise.allSettled(
          noShows
            .filter((a) => a.customerId)
            .map((appt) =>
              communicationEngine
                .sendRecoveryMessage(workspaceId, appt.customerId!, "Missed visit today")
                .catch((e: any) => {
                  logger.warn("[Cron Outreach] Recovery message failed", {
                    workspaceId,
                    appointmentId: appt.id,
                    error: String(e),
                  })
                })
            )
        )
        counters.missedVisits += noShowResults.filter((r) => r.status === "fulfilled").length

        // ─────────────────────────────────────────
        // 2. Journey Risk (stalled > 30 days)
        // ─────────────────────────────────────────
        const atRiskJourneys = await db.customerJourney.findMany({
          where: {
            workspaceId, // ← tenant-scoped
            status: "active",
            startDate: { lt: thirtyDaysAgo },
          },
          select: { id: true, customerId: true, workspaceId: true },
        })

        await Promise.allSettled(
          atRiskJourneys.map((journey) =>
            communicationEngine
              .sendRecoveryMessage(workspaceId, journey.customerId, "Journey momentum lost")
              .catch((e: any) => {
                logger.warn("[Cron Outreach] Journey recovery failed", {
                  workspaceId,
                  journeyId: journey.id,
                  error: String(e),
                })
              })
          )
        )
        counters.atRiskJourneys += atRiskJourneys.length

        // ─────────────────────────────────────────
        // 3. Membership Expiry (expiring in 14 days)
        // ─────────────────────────────────────────
        const expiringMemberships = await db.customerEntitlement.findMany({
          where: {
            workspaceId, // ← tenant-scoped
            status: "active",
            currentPeriodEnd: { gte: fourteenDaysFromNow, lte: fifteenDaysFromNow },
          },
          select: { id: true, ownerId: true, workspaceId: true },
        })

        await Promise.allSettled(
          expiringMemberships.map((membership) =>
            communicationEngine
              .sendRenewalCampaign(workspaceId, membership.ownerId, "14 days")
              .catch((e: any) => {
                logger.warn("[Cron Outreach] Renewal campaign failed", {
                  workspaceId,
                  entitlementId: membership.id,
                  error: String(e),
                })
              })
          )
        )
        counters.expiringMemberships += expiringMemberships.length

        // ─────────────────────────────────────────
        // 4. Appointment Reminders (24h before)
        // ─────────────────────────────────────────
        const tomorrowAppointments = await db.appointment.findMany({
          where: {
            workspaceId, // ← tenant-scoped
            startsAt: { gte: tomorrowStart, lte: tomorrowEnd },
            status: "booked",
          },
          select: { id: true, customerId: true, workspaceId: true, startsAt: true },
        })

        await Promise.allSettled(
          tomorrowAppointments
            .filter((a) => a.customerId)
            .map((appt) => {
              const formattedTime = new Date(appt.startsAt).toLocaleString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              })
              return communicationEngine
                .dispatch({
                  workspaceId,
                  customerId: appt.customerId!,
                  channel: "whatsapp",
                  templateName: "appointment_reminder",
                  variables: { time: formattedTime },
                })
                .catch((e: any) => {
                  logger.warn("[Cron Outreach] Reminder failed", {
                    workspaceId,
                    appointmentId: appt.id,
                    error: String(e),
                  })
                })
            })
        )
        counters.reminders += tomorrowAppointments.length
      } catch (wsErr: any) {
        counters.errors++
        logger.error("[Cron Outreach] Workspace processing failed", wsErr, { workspaceId })
      }
    }

    // Healthcheck.io dead-man's switch ping
    const pingUrl = process.env.CRON_HEALTHCHECK_OUTREACH
    if (pingUrl) await fetch(pingUrl).catch(() => {})

    logger.info("[Cron Outreach] Completed", { ...counters, workspaces: workspaces.length })
    return NextResponse.json({ success: true, counters, workspaces: workspaces.length })
  } catch (error: any) {
    logger.error("[Cron Outreach] Fatal error", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
