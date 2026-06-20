"use server"

import { loadSession } from "@/lib/session"
import { formatError } from "@/lib/errors"
import { packageService } from "../services/package.service"
import { createPackageDefinitionSchema, issuePackageSchema } from "../validators/package.validators"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

function ok<T>(data: T): ActionResult<T> { return { success: true, data } }
function fail(error: unknown): ActionResult<never> {
  const f = formatError(error)
  return { success: false, error: f.message, fields: f.fields }
}

export async function listPackageDefinitionsAction() {
  try {
    const session = await loadSession()
    const result = await packageService.listDefinitions(session.workspace.id)
    // Convert Decimal fields (price) to plain numbers for client serialization
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) { return fail(e) }
}

export async function createPackageDefinitionAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createPackageDefinitionSchema.parse(input)
    return ok(await packageService.createDefinition(session.workspace.id, parsed))
  } catch (e) { return fail(e) }
}

export async function togglePackageDefinitionStatusAction(id: string, isActive: boolean) {
  try {
    const session = await loadSession()
    return ok(await packageService.toggleDefinitionStatus(session.workspace.id, id, isActive))
  } catch (e) { return fail(e) }
}

export async function issuePackageAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = issuePackageSchema.parse(input)
    return ok(await packageService.issuePackageToCustomer(session.workspace.id, parsed))
  } catch (e) { return fail(e) }
}

export async function getActivePackagesAction(customerId: string) {
  try {
    const session = await loadSession()
    return ok(await packageService.getActivePackages(session.workspace.id, customerId))
  } catch (e) { return fail(e) }
}
