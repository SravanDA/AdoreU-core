import { NextResponse } from "next/server"
import { billingService } from "@/domains/memberships/services/billing.service"

export async function POST(request: Request) {
  try {
    // Basic security to ensure this isn't triggered by random clients
    // In production, you would check for an Authorization header or Vercel Cron Secret
    const authHeader = request.headers.get("authorization")
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const results = await billingService.processDailyRenewals()

    return NextResponse.json({
      success: true,
      message: `Processed daily renewals. Success: ${results.successful}, Failed: ${results.failed}`,
      details: results,
    })
  } catch (error: any) {
    console.error("[Cron Billing API] Fatal error:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// Optionally allow GET if triggered by a simple cron service that only supports GET
export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization")
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const results = await billingService.processDailyRenewals()

    return NextResponse.json({
      success: true,
      message: `Processed daily renewals. Success: ${results.successful}, Failed: ${results.failed}`,
      details: results,
    })
  } catch (error: any) {
    console.error("[Cron Billing API] Fatal error:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
