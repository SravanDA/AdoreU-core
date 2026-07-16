"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { CustomerLTVService } from "../services/customer-ltv.service"
import { loadSession } from "@/lib/session"

export async function getTopVIPsAction(limit: number = 10): Promise<ActionResult<any>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await CustomerLTVService.getTopVIPs(workspaceId, limit)
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}

export async function getChurnRadarAction(): Promise<ActionResult<any>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const result = await CustomerLTVService.getChurnRadar(workspaceId)
    return ok(result)
  } catch (error) {
    return fail(error)
  }
}
