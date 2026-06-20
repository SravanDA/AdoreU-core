"use server"

import { loadSession } from "@/lib/session"
import { formatError } from "@/lib/errors"
import { membershipService } from "../services/membership.service"
import { createMembershipPlanSchema, issueMembershipSchema } from "../validators/membership.validators"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

function ok<T>(data: T): ActionResult<T> { return { success: true, data } }
function fail(error: unknown): ActionResult<never> {
  const f = formatError(error)
  return { success: false, error: f.message, fields: f.fields }
}

export async function listMembershipPlansAction() {
  try {
    const session = await loadSession()
    const result = await membershipService.listPlans(session.workspace.id)
    // Convert Decimal fields (price) to plain numbers for client serialization
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) { return fail(e) }
}

export async function createMembershipPlanAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createMembershipPlanSchema.parse(input)
    return ok(await membershipService.createPlan(session.workspace.id, parsed))
  } catch (e) { return fail(e) }
}

export async function toggleMembershipPlanStatusAction(id: string, isActive: boolean) {
  try {
    const session = await loadSession()
    return ok(await membershipService.togglePlanStatus(session.workspace.id, id, isActive))
  } catch (e) { return fail(e) }
}

export async function issueMembershipAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = issueMembershipSchema.parse(input)
    return ok(await membershipService.issueMembershipToCustomer(session.workspace.id, parsed))
  } catch (e) { return fail(e) }
}

export async function getActiveMembershipsAction(customerId: string) {
  try {
    const session = await loadSession()
    return ok(await membershipService.getActiveMemberships(session.workspace.id, customerId))
  } catch (e) { return fail(e) }
}
