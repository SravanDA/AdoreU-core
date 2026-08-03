"use server"

import { revalidatePath } from "next/cache"
import { serializeClient } from "@/lib/serialize"
import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { packageService } from "../services/package.service"
import { createPackageSchema, updatePackageSchema } from "../validators/package.validators"
import type { PackageListFilters } from "../types/package.types"

export async function listPackagesAction(filters: PackageListFilters = {}) {
  try {
    const session = await loadSession()
    const result = await packageService.listPackages(session.workspace.id, filters)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getPackageAction(id: string) {
  try {
    const session = await loadSession()
    const result = await packageService.getPackage(session.workspace.id, id)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function createPackageAction(input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:package.create" })
    const parsed = createPackageSchema.parse(input)
    const result = await packageService.createPackage(session.workspace.id, parsed as any, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function updatePackageAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:package.edit" })
    const parsed = updatePackageSchema.parse(input)
    const result = await packageService.updatePackage(session.workspace.id, id, parsed as any, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function deactivatePackageAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:package.delete" })
    await packageService.deactivatePackage(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok({ id })
  } catch (e) { return fail(e) }
}

export async function duplicatePackageAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:package.create" })
    const result = await packageService.duplicatePackage(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function bulkArchivePackagesAction(ids: string[]) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:package.edit" })
    const result = await packageService.bulkArchivePackages(session.workspace.id, ids, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getPackageAnalyticsAction(id: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await packageService.getPackageAnalytics(session.workspace.id, id)))
  } catch (e) { return fail(e) }
}

export async function getPackageOwnerGlanceKPIsAction() {
  try {
    const session = await loadSession()
    const result = await packageService.getOwnerGlanceKPIs(session.workspace.id)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}
