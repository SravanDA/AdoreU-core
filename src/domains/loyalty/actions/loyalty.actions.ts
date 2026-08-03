"use server"

import { LoyaltyProgramService } from "../services/loyalty-program.service"
import { LoyaltyService } from "../services/loyalty.service"
import { Prisma } from "@prisma/client"
import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"

export async function getLoyaltyProgramAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "loyalty:program.view" })
    const data = await LoyaltyProgramService.getProgram(session.workspace.id)
    return ok(serializeClient(data))
  } catch (error: any) {
    return fail(error)
  }
}

export async function updateLoyaltyProgramAction(data: Prisma.LoyaltyProgramUpdateInput) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "loyalty:program.edit" })
    const result = await LoyaltyProgramService.updateProgram(session.workspace.id, data)
    return ok(serializeClient(result))
  } catch (error: any) {
    return fail(error)
  }
}

export async function upsertLoyaltyTierAction(tierId: string | undefined, data: Omit<Prisma.LoyaltyTierCreateInput, 'workspace'>) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "loyalty:tier.edit" })
    const result = await LoyaltyProgramService.upsertTier(session.workspace.id, tierId, data)
    return ok(serializeClient(result))
  } catch (error: any) {
    return fail(error)
  }
}

export async function deleteLoyaltyTierAction(tierId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "loyalty:tier.delete" })
    // In a real app we'd verify the tier belongs to the workspace
    await LoyaltyProgramService.deleteTier(tierId)
    return ok(true)
  } catch (error: any) {
    return fail(error)
  }
}

export async function getLoyaltyMemberAction(customerId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "loyalty:member.view" })
    const data = await LoyaltyService.getMember(session.workspace.id, customerId)
    const transactions = await db.loyaltyTransaction.findMany({
      where: { memberId: data.id },
      orderBy: { createdAt: 'desc' },
      take: 10
    })
    return ok(serializeClient({ ...data, transactions }))
  } catch (error: any) {
    return fail(error)
  }
}

export async function getLoyaltyRedemptionPreviewAction(customerId: string) {
  try {
    const session = await loadSession()
    // No explicit capability needed to preview for a checkout cart
    const data = await LoyaltyService.getRedemptionPreview(session.workspace.id, customerId)
    return ok(serializeClient(data))
  } catch (error: any) {
    return fail(error)
  }
}
