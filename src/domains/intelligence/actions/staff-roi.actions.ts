"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { StaffROIService } from "../services/staff-roi.service"
import { loadSession } from "@/lib/session"

export async function getStaffROIAction(dateFrom: Date, dateTo: Date): Promise<ActionResult<any>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await StaffROIService.calculateStaffROI(workspaceId, { dateFrom, dateTo })
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}

export async function getCommissionForecastAction(lookaheadDays: number): Promise<ActionResult<any>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await StaffROIService.forecastCommissions(workspaceId, lookaheadDays)
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}

export async function getDailyTopPerformersAction(dateFrom: Date, dateTo: Date): Promise<ActionResult<any>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await StaffROIService.getDailyTopPerformers(workspaceId, { dateFrom, dateTo })
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}
