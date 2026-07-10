"use server"

import { ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { taxConfigService } from "../pricing/tax-config.service"

export async function listTaxCategoriesAction() {
  try {
    const session = await loadSession()
    // Convert Decimal/Date objects to plain objects
    const { serializeClient } = await import("@/lib/serialize")
    const categories = await taxConfigService.getTaxCategories(session.workspace.id)
    return ok(serializeClient(categories))
  } catch (error) {
    return fail(error)
  }
}

export async function createTaxCategoryAction(input: {
  name: string
  description?: string
  isDefault?: boolean
  isTaxInclusive?: boolean
  rates: { name: string; percentage: number }[]
}) {
  try {
    const session = await loadSession()
    // Need capability check here in a real app
    const { serializeClient } = await import("@/lib/serialize")
    const category = await taxConfigService.createTaxCategory(session.workspace.id, input)
    return ok(serializeClient(category))
  } catch (error) {
    return fail(error)
  }
}
