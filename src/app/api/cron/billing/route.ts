import { NextResponse } from "next/server"
import { redis } from "@/lib/queue/redis"
import { membershipRenewalService } from "@/domains/catalog/services/membership-renewal.service"
import { requireCronAuth } from "@/lib/api-auth"
import { logger } from "@/lib/logger"

// Runs daily at 1am UTC (configured in vercel.json)
// Processes auto-renewal for all CustomerEntitlement records expiring today

async function handler(request: Request) {
  try {
    const authError = requireCronAuth(request)
    if (authError) return authError

    // Idempotency guard: only run once per calendar day
    const todayKey = `cron:billing:${new Date().toISOString().slice(0, 10)}`
    const acquired = await redis.set(todayKey, "1", "EX", 82800, "NX") // 23h TTL
    if (!acquired) {
      logger.info("[Cron Billing] Already ran today — skipping")
      return NextResponse.json({ skipped: true, reason: "Already ran today" })
    }

    const results = await membershipRenewalService.processDailyRenewals()

    // Healthcheck.io dead-man's switch ping
    const pingUrl = process.env.CRON_HEALTHCHECK_BILLING
    if (pingUrl) await fetch(pingUrl).catch(() => {})

    logger.info("[Cron Billing] Completed", results as any)
    return NextResponse.json({
      success: true,
      message: `Processed daily renewals. Success: ${results.successful}, Failed: ${results.failed}, Skipped: ${results.skipped}`,
      details: results,
    })
  } catch (error: any) {
    logger.error("[Cron Billing] Fatal error", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  return handler(request)
}

export async function GET(request: Request) {
  return handler(request)
}
