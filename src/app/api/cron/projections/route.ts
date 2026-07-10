import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { redis } from "@/lib/queue/redis"
import { ProjectionEngineService } from "@/domains/intelligence/projections/projection-engine.service"
import { measureActionOutcome } from "@/domains/intelligence/core/trust.service"
import { startOfDay, endOfDay, addDays } from "date-fns"
import { requireCronAuth } from "@/lib/api-auth"
import { logger } from "@/lib/logger"

// This route is triggered nightly by Vercel Cron (see vercel.json)
export async function POST(req: NextRequest) {
  try {
    const authError = requireCronAuth(req)
    if (authError) return authError

    // Idempotency guard: only run once per calendar day
    const todayKey = `cron:projections:${new Date().toISOString().slice(0, 10)}`
    const acquired = await redis.set(todayKey, "1", "EX", 82800, "NX")
    if (!acquired) {
      logger.info("[Cron Projections] Already ran today — skipping")
      return NextResponse.json({ skipped: true, reason: "Already ran today" })
    }

    const workspaces = await db.workspace.findMany({ select: { id: true } })
    let processed = 0
    let failed = 0

    // Process in parallel batches of 10
    const chunks: { id: string }[][] = []
    for (let i = 0; i < workspaces.length; i += 10) {
      chunks.push(workspaces.slice(i, i + 10))
    }
    for (const chunk of chunks) {
      const results = await Promise.allSettled(
        chunk.map(async (ws) => {
          await ProjectionEngineService.recalculateAll(ws.id)

          // --- LEARNING LOOP ---
          // Evaluate AI decisions from 7 days ago to adjust trust levels
          const today = new Date()
          const sevenDaysAgoStart = startOfDay(addDays(today, -7))
          const sevenDaysAgoEnd = endOfDay(addDays(today, -7))

          const decisionsToEvaluate = await db.aIDecisionLog.findMany({
            where: {
              workspaceId: ws.id,
              createdAt: { gte: sevenDaysAgoStart, lte: sevenDaysAgoEnd },
              outcomeSuccess: null
            }
          })

          for (const decision of decisionsToEvaluate) {
            try {
              let success = false
              // Basic outcome evaluation: did the customer book an appointment after the AI action?
              if ((decision.actionType === "rebooking" || decision.actionType === "recovery") && decision.entityType === "customer") {
                const futureAppt = await db.appointment.findFirst({
                  where: { 
                    customerId: decision.entityId, 
                    createdAt: { gt: decision.createdAt },
                    status: { in: ["booked", "completed", "checked_in"] }
                  }
                })
                success = !!futureAppt
              }
              await measureActionOutcome(decision.id, success)
            } catch (err) {
              logger.error("[Cron Projections] Learning Loop evaluation failed", err, { decisionId: decision.id })
            }
          }
        })
      )
      results.forEach(r => r.status === "fulfilled" ? processed++ : failed++)
    }

    // Healthcheck ping
    const pingUrl = process.env.CRON_HEALTHCHECK_PROJECTIONS
    if (pingUrl) await fetch(pingUrl).catch(() => {})

    logger.info("[Cron Projections] Completed", { processed, failed })
    return NextResponse.json({ success: true, processed, failed })
  } catch (error) {
    logger.error("[Cron Projections] Fatal error", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}

