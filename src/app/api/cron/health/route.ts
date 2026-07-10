import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { redis } from "@/lib/queue/redis"
import { businessHealthService } from "@/domains/intelligence/scoring/business-health.service"
import { requireCronAuth } from "@/lib/api-auth"
import { logger } from "@/lib/logger"

export async function POST(request: Request) {
  try {
    const authError = requireCronAuth(request)
    if (authError) return authError

    // Idempotency guard: only run once per calendar day
    const todayKey = `cron:health:${new Date().toISOString().slice(0, 10)}`
    const acquired = await redis.set(todayKey, "1", "EX", 82800, "NX") // 23h TTL
    if (!acquired) {
      logger.info("[Cron Health] Already ran today — skipping", { lockKey: todayKey })
      return NextResponse.json({ skipped: true, reason: "Already ran today" })
    }

    const workspaces = await db.workspace.findMany({ select: { id: true } })
    let successful = 0
    let failed = 0

    // Process in parallel batches of 10 to avoid Vercel function timeout
    const chunks = []
    for (let i = 0; i < workspaces.length; i += 10) {
      chunks.push(workspaces.slice(i, i + 10))
    }
    for (const chunk of chunks) {
      const results = await Promise.allSettled(
        chunk.map(ws => businessHealthService.takeDailySnapshot(ws.id))
      )
      results.forEach(r => r.status === "fulfilled" ? successful++ : failed++)
      if (failed > 0) {
        const errs = results.filter((r): r is PromiseRejectedResult => r.status === "rejected")
        errs.forEach(e => logger.error("[Cron Health] Snapshot failed for workspace", e.reason))
      }
    }

    // Healthcheck.io dead-man's switch ping
    const pingUrl = process.env.CRON_HEALTHCHECK_HEALTH
    if (pingUrl) await fetch(pingUrl).catch(() => {})

    logger.info("[Cron Health] Completed", { successful, failed, total: workspaces.length })
    return NextResponse.json({ success: true, successful, failed, total: workspaces.length })
  } catch (error: any) {
    logger.error("[Cron Health] Fatal error", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function GET(request: Request) {
  return POST(request)
}
