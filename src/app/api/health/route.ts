import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { redis } from "@/lib/queue/redis"

/**
 * Health Check Endpoint
 * GET /api/health
 *
 * Returns 200 when all critical dependencies are reachable.
 * Returns 503 when any dependency is unhealthy.
 *
 * Used by: load balancers, uptime monitors, worker liveness checks.
 */
export async function GET() {
  const checks: Record<string, boolean | string> = {
    database: false,
    redis: false,
    timestamp: new Date().toISOString(),
    version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
  }

  // Database check
  try {
    await db.$queryRaw`SELECT 1`
    checks.database = true
  } catch (e: any) {
    checks.database = false
    checks.databaseError = e?.message ?? "unknown"
  }

  // Redis check
  try {
    const pong = await Promise.race([
      redis.ping(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 3000))
    ])
    checks.redis = pong === "PONG"
  } catch (e: any) {
    checks.redis = false
    checks.redisError = e?.message ?? "unknown"
  }

  const allHealthy = checks.database === true && checks.redis === true

  return NextResponse.json(
    {
      status: allHealthy ? "ok" : "degraded",
      checks,
    },
    { status: allHealthy ? 200 : 503 }
  )
}
