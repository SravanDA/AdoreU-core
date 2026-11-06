import { NextResponse } from "next/server"
import { requireCronAuth } from "@/lib/api-auth"
import { logger } from "@/lib/logger"

export async function POST(request: Request) {
  try {
    const authError = requireCronAuth(request)
    if (authError) return authError

    const pingUrl = process.env.CRON_HEALTHCHECK_HEALTH
    if (pingUrl) await fetch(pingUrl).catch(() => {})

    logger.info("[Cron Health] Health check completed")
    return NextResponse.json({ success: true, timestamp: new Date().toISOString() })
  } catch (error: any) {
    logger.error("[Cron Health] Fatal error", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
