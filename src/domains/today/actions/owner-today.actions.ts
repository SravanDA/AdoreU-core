"use server"

import { loadSession } from "@/lib/session"
import { formatError } from "@/lib/errors"
import { ownerIntelligenceService } from "@/domains/intelligence/services/owner-intelligence.service"
import type { OwnerTodayDashboard } from "@/domains/intelligence/types/owner-intelligence.types"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string }

function ok<T>(data: T): ActionResult<T> {
  return { success: true, data }
}

function fail(error: unknown): ActionResult<never> {
  const formatted = formatError(error)
  return { success: false, error: formatted.message }
}

export async function getOwnerDashboardAction(): Promise<ActionResult<OwnerTodayDashboard>> {
  try {
    const session = await loadSession()
    const dashboard = await ownerIntelligenceService.getOwnerDashboard(
      session.workspace.id,
      session.user.fullName,
      session.workspace.name
    )
    return ok(JSON.parse(JSON.stringify(dashboard)))
  } catch (e) {
    return fail(e)
  }
}

// Legacy — kept for backward compatibility
export async function getOwnerTodayOverviewAction() {
  try {
    const session = await loadSession()
    const overview = await ownerIntelligenceService.getTodayOverview(session.workspace.id)
    return { success: true as const, data: overview }
  } catch (e) {
    const formatted = formatError(e)
    return { success: false as const, error: formatted.message }
  }
}

export async function authorizeDecisionAction(decisionId: string) {
  try {
    const session = await loadSession()
    console.log(`[OwnerAction] Decision ${decisionId} authorized by ${session.user.id}`)
    return { success: true as const, data: true }
  } catch (e) {
    const formatted = formatError(e)
    return { success: false as const, error: formatted.message }
  }
}
