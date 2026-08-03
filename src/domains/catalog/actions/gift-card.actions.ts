"use server"

import { revalidatePath } from "next/cache"
import { serializeClient } from "@/lib/serialize"
import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { giftCardService } from "../services/gift-card.service"
import { createGiftCardSchema, updateGiftCardSchema } from "../validators/gift-card.validators"
import type { GiftCardListFilters } from "../types/gift-card.types"

export async function listGiftCardsAction(filters: GiftCardListFilters = {}) {
  try {
    const session = await loadSession()
    const result = await giftCardService.listGiftCards(session.workspace.id, filters)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getGiftCardAction(id: string) {
  try {
    const session = await loadSession()
    const result = await giftCardService.getGiftCard(session.workspace.id, id)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function createGiftCardAction(input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:gift_card.create" })
    const parsed = createGiftCardSchema.parse(input)
    const result = await giftCardService.createGiftCard(session.workspace.id, parsed as any, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function updateGiftCardAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:gift_card.edit" })
    const parsed = updateGiftCardSchema.parse(input)
    const result = await giftCardService.updateGiftCard(session.workspace.id, id, parsed as any, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function deactivateGiftCardAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:gift_card.delete" })
    await giftCardService.deactivateGiftCard(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok({ id })
  } catch (e) { return fail(e) }
}

export async function duplicateGiftCardAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:gift_card.create" })
    const result = await giftCardService.duplicateGiftCard(session.workspace.id, id, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function bulkArchiveGiftCardsAction(ids: string[]) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:gift_card.edit" })
    const result = await giftCardService.bulkArchiveGiftCards(session.workspace.id, ids, session.user.id)
    revalidatePath("/catalog")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getGiftCardAnalyticsAction(id: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await giftCardService.getGiftCardAnalytics(session.workspace.id, id)))
  } catch (e) { return fail(e) }
}
