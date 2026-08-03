"use server"

import { ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { getTenantDb } from "@/lib/tenant-db"
import { requireCapability } from "@/lib/capability"
import { z } from "zod"

const createDiscountSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.number().min(0)
})

export async function listPricingPoliciesAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:discount.view" })
    const { serializeClient } = await import("@/lib/serialize")
    const tenantDb = getTenantDb(session.workspace.id)
    
    // We fetch global promotions for this simple settings page
    const policies = await tenantDb.promotion.findMany({
      where: { 
        workspaceId: session.workspace.id
      },
      orderBy: { createdAt: 'desc' }
    })
    
    return ok(serializeClient(policies))
  } catch (error) {
    return fail(error)
  }
}

export async function createGlobalDiscountAction(input: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:discount.edit" })
    const parsed = createDiscountSchema.parse(input)
    
    const { serializeClient } = await import("@/lib/serialize")
    const tenantDb = getTenantDb(session.workspace.id)

    const promotion = await tenantDb.promotion.create({
      data: {
        workspaceId: session.workspace.id,
        name: parsed.name,
        description: parsed.description,
        triggerType: 'automatic',
        scope: 'cart',
        mode: parsed.discountType === 'fixed' ? 'fixed_amount' : 'percentage',
        value: parsed.discountValue,
        status: 'active',
        validFrom: new Date(),
        createdBy: session.user.id
      }
    })

    return ok(serializeClient(promotion))
  } catch (error) {
    return fail(error)
  }
}

export async function deletePricingPolicyAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:discount.delete" })
    const tenantDb = getTenantDb(session.workspace.id)
    await tenantDb.promotion.delete({
      where: { id, workspaceId: session.workspace.id }
    })
    return ok(true)
  } catch (error) {
    return fail(error)
  }
}
