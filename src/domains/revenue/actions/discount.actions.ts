"use server"

import { ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { getTenantDb } from "@/lib/tenant-db"

export async function listPricingPoliciesAction() {
  try {
    const session = await loadSession()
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

export async function createGlobalDiscountAction(input: {
  name: string
  description?: string
  discountType: "percentage" | "fixed"
  discountValue: number
}) {
  try {
    const session = await loadSession()
    const { serializeClient } = await import("@/lib/serialize")
    const tenantDb = getTenantDb(session.workspace.id)

    const promotion = await tenantDb.promotion.create({
      data: {
        workspaceId: session.workspace.id,
        name: input.name,
        description: input.description,
        triggerType: 'automatic',
        scope: 'cart',
        mode: input.discountType === 'fixed' ? 'fixed_amount' : 'percentage',
        value: input.discountValue,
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
    const tenantDb = getTenantDb(session.workspace.id)
    await tenantDb.promotion.delete({
      where: { id, workspaceId: session.workspace.id }
    })
    return ok(true)
  } catch (error) {
    return fail(error)
  }
}
