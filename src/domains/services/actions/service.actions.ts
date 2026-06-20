"use server"

// AdoreU — Service Server Actions
// Rule: Actions orchestrate. Services decide. No business logic here.

import { loadSession } from "@/lib/session"
import { serviceService } from "../services/service.service"
import { formatError } from "@/lib/errors"
import {
  createServiceSchema,
  updateServiceSchema,
  createCategorySchema,
  updateCategorySchema,
  assignStaffSchema,
} from "../validators/service.validators"
import type { ServiceListFilters } from "../types/service.types"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

function ok<T>(data: T): ActionResult<T> {
  return { success: true, data }
}
function fail(error: unknown): ActionResult<never> {
  const formatted = formatError(error)
  return { success: false, error: formatted.message, fields: formatted.fields }
}

// ─── Category Actions ─────────────────────────────────────────

export async function listCategoriesAction() {
  try {
    const session = await loadSession()
    return ok(await serviceService.listCategories(session.workspace.id))
  } catch (e) { return fail(e) }
}

export async function createCategoryAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createCategorySchema.parse(input)
    return ok(await serviceService.createCategory(session.workspace.id, parsed))
  } catch (e) { return fail(e) }
}

export async function updateCategoryAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = updateCategorySchema.parse(input)
    return ok(await serviceService.updateCategory(session.workspace.id, id, parsed))
  } catch (e) { return fail(e) }
}

export async function deleteCategoryAction(id: string) {
  try {
    const session = await loadSession()
    await serviceService.deleteCategory(session.workspace.id, id)
    return ok({ id })
  } catch (e) { return fail(e) }
}

// ─── Service Actions ──────────────────────────────────────────

export async function listServicesAction(filters: ServiceListFilters = {}) {
  try {
    const session = await loadSession()
    const result = await serviceService.listServices(session.workspace.id, filters)
    // Convert Decimal fields (price) to plain numbers for client serialization
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) { return fail(e) }
}

export async function getServiceAction(id: string) {
  try {
    const session = await loadSession()
    const result = await serviceService.getService(session.workspace.id, id)
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) { return fail(e) }
}

export async function createServiceAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createServiceSchema.parse(input)
    return ok(await serviceService.createService(session.workspace.id, parsed, session.user.id))
  } catch (e) { return fail(e) }
}

export async function updateServiceAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = updateServiceSchema.parse(input)
    return ok(await serviceService.updateService(session.workspace.id, id, parsed, session.user.id))
  } catch (e) { return fail(e) }
}

export async function deactivateServiceAction(id: string) {
  try {
    const session = await loadSession()
    return ok(await serviceService.deactivateService(session.workspace.id, id, session.user.id))
  } catch (e) { return fail(e) }
}

export async function deleteServiceAction(id: string) {
  try {
    const session = await loadSession()
    await serviceService.deleteService(session.workspace.id, id)
    return ok({ id })
  } catch (e) { return fail(e) }
}

// ─── Staff Assignment Actions ─────────────────────────────────

export async function assignStaffToServiceAction(serviceId: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = assignStaffSchema.parse(input)
    return ok(await serviceService.assignStaff(session.workspace.id, serviceId, parsed))
  } catch (e) { return fail(e) }
}

export async function removeStaffFromServiceAction(serviceId: string, staffId: string) {
  try {
    const session = await loadSession()
    await serviceService.removeStaff(session.workspace.id, serviceId, staffId)
    return ok({ serviceId, staffId })
  } catch (e) { return fail(e) }
}

export async function getServiceStaffAction(serviceId: string) {
  try {
    const session = await loadSession()
    return ok(await serviceService.getAssignedStaff(session.workspace.id, serviceId))
  } catch (e) { return fail(e) }
}

export async function updateServiceProductsAction(serviceId: string, products: { productId: string, quantityConsumed: number }[]) {
  try {
    const session = await loadSession()
    return ok(await serviceService.updateServiceProducts(session.workspace.id, serviceId, products))
  } catch (e) { return fail(e) }
}
