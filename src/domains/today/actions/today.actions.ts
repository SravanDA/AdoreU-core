"use server"

import { loadSession } from "@/lib/session"
import { formatError } from "@/lib/errors"
import { intelligenceService } from "@/domains/intelligence/services/intelligence.service"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

function ok<T>(data: T): ActionResult<T> { return { success: true, data } }
function fail(error: unknown): ActionResult<never> {
  const f = formatError(error)
  return { success: false, error: f.message, fields: f.fields }
}

export async function getTodayOverviewAction() {
  try {
    const session = await loadSession()
    // Convert to plain JS object to avoid Decimal serialization issues
    const data = await intelligenceService.getTodayOverview(session.workspace.id)
    return ok(JSON.parse(JSON.stringify(data)))
  } catch (e) {
    return fail(e)
  }
}

export async function dismissSignalAction(signalId: string) {
  try {
    const session = await loadSession()
    await intelligenceService.dismissSignal(session.workspace.id, signalId)
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}

export async function actionOpportunityAction(opportunityId: string) {
  try {
    const session = await loadSession()
    await intelligenceService.actionOpportunity(session.workspace.id, opportunityId, session.user.id)
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}
