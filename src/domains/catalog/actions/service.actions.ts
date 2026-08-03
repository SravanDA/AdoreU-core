"use server"

import { revalidatePath } from "next/cache"
import { serializeClient } from "@/lib/serialize"

import { ActionResult, ok, fail } from "@/lib/action-result"

// AdoreU — Service Server Actions
// Rule: Actions orchestrate. Services decide. No business logic here.

import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { serviceService } from "../services/service.service"
import {
  createServiceSchema,
  updateServiceSchema,
  createCategorySchema,
  updateCategorySchema,
  assignStaffSchema,
} from "../validators/service.validators"
import type { ServiceListFilters } from "../types/service.types"



// ─── Category Actions ─────────────────────────────────────────

export async function listCategoriesAction() {
  try {
    const session = await loadSession()
    return ok(serializeClient(await serviceService.listCategories(session.workspace.id)))
  } catch (e) { return fail(e) }
}

export async function createCategoryAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createCategorySchema.parse(input)
    const result = await serviceService.createCategory(session.workspace.id, parsed)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function updateCategoryAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = updateCategorySchema.parse(input)
    const result = await serviceService.updateCategory(session.workspace.id, id, parsed)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function deleteCategoryAction(id: string) {
  try {
    const session = await loadSession()
    await serviceService.deleteCategory(session.workspace.id, id)
    revalidatePath("/catalog")
    return ok({ id })
  } catch (e) { return fail(e) }
}

// ─── Service Actions ──────────────────────────────────────────

export async function listServicesAction(filters: ServiceListFilters = {}) {
  try {
    const session = await loadSession()
    const result = await serviceService.listServices(session.workspace.id, filters)
    // Convert Decimal fields (price) to plain numbers for client serialization
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getServiceAction(id: string) {
  try {
    const session = await loadSession()
    const result = await serviceService.getService(session.workspace.id, id)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function createServiceAction(input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:service.create" })
    const parsed = createServiceSchema.parse(input)
    const result = await serviceService.createService(session.workspace.id, parsed, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function updateServiceAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:service.edit" })
    const parsed = updateServiceSchema.parse(input)
    const result = await serviceService.updateService(session.workspace.id, id, parsed, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function deactivateServiceAction(id: string) {
  try {
    const session = await loadSession()
    const result = await serviceService.deactivateService(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function deleteServiceAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:service.delete" })
    await serviceService.deleteService(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok({ id })
  } catch (e) { return fail(e) }
}

export async function restoreServiceAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:service.edit" })
    const result = await serviceService.restoreService(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function duplicateServiceAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:service.create" })
    const result = await serviceService.duplicateService(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function bulkArchiveServicesAction(ids: string[]) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:service.edit" })
    const result = await serviceService.bulkArchiveServices(session.workspace.id, ids, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function bulkDeleteServicesAction(ids: string[]) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:service.delete" })
    const result = await serviceService.bulkDeleteServices(session.workspace.id, ids, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function bulkRestoreServicesAction(ids: string[]) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:service.edit" })
    const result = await serviceService.bulkRestoreServices(session.workspace.id, ids, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getServiceAnalyticsAction(id: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await serviceService.getServiceAnalytics(session.workspace.id, id)))
  } catch (e) { return fail(e) }
}

// ─── Staff Assignment Actions ─────────────────────────────────

export async function assignStaffToServiceAction(serviceId: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = assignStaffSchema.parse(input)
    return ok(serializeClient(await serviceService.assignStaff(session.workspace.id, serviceId, parsed)))
  } catch (e) { return fail(e) }
}

export async function assignAllStaffToServiceAction(serviceId: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await serviceService.assignAllStaff(session.workspace.id, serviceId)))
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
    return ok(serializeClient(await serviceService.getAssignedStaff(session.workspace.id, serviceId)))
  } catch (e) { return fail(e) }
}

export async function updateServiceProductsAction(serviceId: string, products: { productId: string, quantityConsumed: number }[]) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await serviceService.updateServiceProducts(session.workspace.id, serviceId, products)))
  } catch (e) { return fail(e) }
}
