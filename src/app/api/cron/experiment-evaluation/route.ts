import { NextResponse } from "next/server"
import { experimentEngineService } from "@/domains/intelligence/engines/experiment-engine.service"

export async function GET(req: Request) {
  // Validate Vercel Cron Secret in production
  if (process.env.NODE_ENV === 'production') {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
  }

  try {
    const concludedCount = await experimentEngineService.evaluateRunningExperiments()
    return NextResponse.json({ success: true, concludedCount })
  } catch (error) {
    console.error("[CRON] Experiment Evaluation Error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
