"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { ReportFilters, ReportResult, SalesRow, StaffRow, ServiceRow, RetentionRow, ForecastRow, UtilizationRow } from "../types/reporting.types"
import { ReportingService } from "../services/reporting.service"
import { LLMGatewayService } from "../agents/llm-gateway.service"
import { loadSession } from "@/lib/session"

export async function getSalesReportAction(filters: ReportFilters): Promise<ActionResult<ReportResult<SalesRow>>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await ReportingService.salesSummary(workspaceId, filters)
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}

export async function getStaffReportAction(filters: ReportFilters): Promise<ActionResult<ReportResult<StaffRow>>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await ReportingService.staffPerformance(workspaceId, filters)
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}

export async function getServiceReportAction(filters: ReportFilters): Promise<ActionResult<ReportResult<ServiceRow>>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await ReportingService.servicePerformance(workspaceId, filters)
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}

export async function getRetentionReportAction(filters: ReportFilters): Promise<ActionResult<ReportResult<RetentionRow>>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await ReportingService.retentionSummary(workspaceId, filters)
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}

export async function getForecastReportAction(filters: ReportFilters): Promise<ActionResult<ReportResult<ForecastRow>>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await ReportingService.forecastSummary(workspaceId, filters)
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}

export async function getUtilizationReportAction(filters: ReportFilters): Promise<ActionResult<ReportResult<UtilizationRow>>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await ReportingService.utilizationSummary(workspaceId, filters)
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}

export async function getAIInsightsAction(reportType: string, reportData: any): Promise<ActionResult<string>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    
    // We only send the totals and chart data to avoid sending large row arrays and PII
    const safeContext = {
      reportType,
      totals: reportData.totals,
      topItems: reportData.chartData?.slice(0, 5) // top 5 items from chart
    }

    const systemPrompt = `You are a salon business analyst. Analyze the provided ${reportType} report data and provide 3-5 specific, actionable insights. Focus on trends, anomalies, and recommendations. Format as a markdown list with bold key phrases.`

    const userPrompt = `Generate insights for the ${reportType} report.`

    const insights = await LLMGatewayService.generateCompletion(
      workspaceId,
      "insights_engine",
      {
        system: systemPrompt,
        user: userPrompt,
        context: safeContext
      }
    )

    return ok(insights)
  } catch (error) {
    return fail(error)
  }
}
