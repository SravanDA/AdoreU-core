"use server"

import { revalidatePath } from "next/cache"
import { serializeClient } from "@/lib/serialize"
import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { membershipService } from "../services/membership.service"
import { createMembershipSchema, updateMembershipSchema } from "../validators/membership.validators"
import type { MembershipListFilters } from "../types/membership.types"

export async function listMembershipsAction(filters: MembershipListFilters = {}) {
  try {
    const session = await loadSession()
    const result = await membershipService.listMemberships(session.workspace.id, filters)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getMembershipAction(id: string) {
  try {
    const session = await loadSession()
    const result = await membershipService.getMembership(session.workspace.id, id)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function createMembershipAction(input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:membership.create" })
    const parsed = createMembershipSchema.parse(input)
    const result = await membershipService.createMembership(session.workspace.id, parsed as any, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function updateMembershipAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:membership.edit" })
    const parsed = updateMembershipSchema.parse(input)
    const result = await membershipService.updateMembership(session.workspace.id, id, parsed as any, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function deactivateMembershipAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:membership.delete" })
    await membershipService.deactivateMembership(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok({ id })
  } catch (e) { return fail(e) }
}

export async function duplicateMembershipAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:membership.create" })
    const result = await membershipService.duplicateMembership(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function bulkArchiveMembershipsAction(ids: string[]) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:membership.edit" })
    const result = await membershipService.bulkArchiveMemberships(session.workspace.id, ids, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getMembershipAnalyticsAction(id: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await membershipService.getMembershipAnalytics(session.workspace.id, id)))
  } catch (e) { return fail(e) }
}

export async function getMembershipOwnerGlanceKPIsAction() {
  try {
    const session = await loadSession()
    const result = await membershipService.getOwnerGlanceKPIs(session.workspace.id)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}
