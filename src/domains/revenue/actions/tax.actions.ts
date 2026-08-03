"use server"

import { ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { taxConfigService } from "../pricing/tax-config.service"
import { requireCapability } from "@/lib/capability"
import { z } from "zod"

const createTaxCategorySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  isDefault: z.boolean().optional(),
  isTaxInclusive: z.boolean().optional(),
  rates: z.array(z.object({
    name: z.string().min(1),
    percentage: z.number().min(0)
  })).min(1)
})

export async function listTaxCategoriesAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:tax.view" })
    
    // Convert Decimal/Date objects to plain objects
    const { serializeClient } = await import("@/lib/serialize")
    const categories = await taxConfigService.getTaxCategories(session.workspace.id)
    return ok(serializeClient(categories))
  } catch (error) {
    return fail(error)
  }
}

export async function createTaxCategoryAction(input: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:tax.edit" })
    const parsed = createTaxCategorySchema.parse(input)
    
    const { serializeClient } = await import("@/lib/serialize")
    const category = await taxConfigService.createTaxCategory(session.workspace.id, parsed)
    return ok(serializeClient(category))
  } catch (error) {
    return fail(error)
  }
}
