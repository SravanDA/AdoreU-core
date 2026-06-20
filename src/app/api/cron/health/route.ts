import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { businessHealthService } from "@/domains/business/services/business-health.service"

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization")
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const workspaces = await db.workspace.findMany({ select: { id: true } })
    let successful = 0
    let failed = 0

    for (const workspace of workspaces) {
      try {
        await businessHealthService.takeDailySnapshot(workspace.id)
        successful++
      } catch (error) {
        console.error(`[Cron Health API] Failed for workspace ${workspace.id}:`, error)
        failed++
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed health snapshots. Success: ${successful}, Failed: ${failed}`,
      details: { successful, failed },
    })
  } catch (error: any) {
    console.error("[Cron Health API] Fatal error:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function GET(request: Request) {
  return POST(request)
}
