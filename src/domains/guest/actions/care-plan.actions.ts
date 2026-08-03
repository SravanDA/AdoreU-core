"use server"

import { loadSession } from "@/lib/session"
import { formatError } from "@/lib/errors"
import { carePlanService } from "../services/care-plan.service"
import { requireCapability } from "@/lib/capability"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

function ok<T>(data: T): ActionResult<T> { return { success: true, data } }
function fail(error: unknown): ActionResult<never> {
  const f = formatError(error)
  return { success: false, error: f.message, fields: f.fields }
}

export async function createCarePlanAction(
  customerId: string,
  outcomeId: string,
  consultationId: string,
  items: Array<{ title: string; type: "SERVICE" | "PRODUCT" | "HOMECARE"; sequenceOrder: number; description?: string }>,
  expiresAt?: Date
) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "customers.view" })
    const result = await carePlanService.createCarePlan(session.workspace.id, customerId, outcomeId, consultationId, items, expiresAt)
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) {
    return fail(e)
  }
}

export async function getCustomerCarePlansAction(customerId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "customers.view" })
    const result = await carePlanService.getCustomerCarePlans(session.workspace.id, customerId)
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) {
    return fail(e)
  }
}

export async function completeCarePlanSessionAction(planId: string, itemId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "customers.edit" })
    const result = await carePlanService.completeSession(session.workspace.id, planId, itemId)
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) {
    return fail(e)
  }
}
