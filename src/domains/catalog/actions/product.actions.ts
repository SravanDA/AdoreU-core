"use server"

import { revalidatePath } from "next/cache"
import { serializeClient } from "@/lib/serialize"
import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { productService } from "../services/product.service"
import { createProductSchema, updateProductSchema } from "../validators/product.validators"
import type { ProductListFilters } from "../types/product.types"

export async function listProductsAction(filters: ProductListFilters = {}) {
  try {
    const session = await loadSession()
    const result = await productService.listProducts(session.workspace.id, filters)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getProductAction(id: string) {
  try {
    const session = await loadSession()
    const result = await productService.getProduct(session.workspace.id, id)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function createProductAction(input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:product.create" })
    const parsed = createProductSchema.parse(input)
    const result = await productService.createProduct(session.workspace.id, parsed as any, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function updateProductAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:product.edit" })
    const parsed = updateProductSchema.parse(input)
    const result = await productService.updateProduct(session.workspace.id, id, parsed as any, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function deactivateProductAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:product.delete" })
    await productService.deactivateProduct(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok({ id })
  } catch (e) { return fail(e) }
}

export async function deleteProductAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:product.delete" })
    await productService.deleteProduct(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok({ id })
  } catch (e) { return fail(e) }
}

export async function duplicateProductAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:product.create" })
    const result = await productService.duplicateProduct(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function bulkArchiveProductsAction(ids: string[]) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:product.edit" })
    const result = await productService.bulkArchiveProducts(session.workspace.id, ids, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function bulkDeleteProductsAction(ids: string[]) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:product.delete" })
    const result = await productService.bulkDeleteProducts(session.workspace.id, ids, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getProductAnalyticsAction(id: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await productService.getProductAnalytics(session.workspace.id, id)))
  } catch (e) { return fail(e) }
}
