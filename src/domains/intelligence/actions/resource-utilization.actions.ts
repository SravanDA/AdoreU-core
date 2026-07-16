"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { ResourceUtilizationService } from "../services/resource-utilization.service"
import { loadSession } from "@/lib/session"

export async function getUtilizationRatesAction(days: number = 30): Promise<ActionResult<any>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const dateTo = new Date()
    const dateFrom = new Date(dateTo.getTime() - days * 24 * 60 * 60 * 1000)

    const result = await ResourceUtilizationService.getUtilizationRates(workspaceId, dateFrom, dateTo)
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}
