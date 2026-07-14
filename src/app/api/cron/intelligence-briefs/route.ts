import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { intelligencePipelineService } from "@/domains/intelligence/core/intelligence-pipeline.service"
import { intelligenceBriefService } from "@/domains/intelligence/core/intelligence-brief.service"
import { startOfDay } from "date-fns"

export async function GET(req: Request) {
  // Validate Vercel Cron Secret in production
  if (process.env.NODE_ENV === 'production') {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
  }

  try {
    // 1. Fetch all active workspaces
    const workspaces = await db.workspace.findMany({
      where: { status: "active" },
      select: { id: true }
    })

    const today = startOfDay(new Date())
    let processedCount = 0

    for (const workspace of workspaces) {
      // 2. Run the intelligence pipeline to generate today's decisions
      // (This automatically recalculates goal urgency and gap states)
      const pipelineResult = await intelligencePipelineService.runPipeline(workspace.id)

      // 3. Generate Today's Mission
      const mission = await intelligenceBriefService.generateTodayMission(
        workspace.id,
        pipelineResult.decisions
      )

      // 4. Save to IntelligenceBrief (daily)
      await db.intelligenceBrief.upsert({
        where: {
          workspaceId_briefType_date: {
            workspaceId: workspace.id,
            briefType: "daily",
            date: today
          }
        },
        update: {
          goalSummary: mission.goalProgress as any,
          topSignals: pipelineResult.signals as any,
          executionPlan: mission as any,
          narrative: mission.morningCoachNote
        },
        create: {
          workspaceId: workspace.id,
          briefType: "daily",
          date: today,
          goalSummary: mission.goalProgress as any,
          topSignals: pipelineResult.signals as any,
          executionPlan: mission as any,
          narrative: mission.morningCoachNote
        }
      })
      
      processedCount++
    }

    return NextResponse.json({ success: true, processedCount })
  } catch (error) {
    console.error("[CRON] Intelligence Briefs Error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
