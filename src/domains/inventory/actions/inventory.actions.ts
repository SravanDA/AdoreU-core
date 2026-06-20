"use server"

import { loadSession } from "@/lib/session"
import { inventoryService } from "../services/inventory.service"
import { adjustStockSchema, createProductSchema } from "../validators/inventory.validators"
import { formatError } from "@/lib/errors"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

function ok<T>(data: T): ActionResult<T> { return { success: true, data } }
function fail(error: unknown): ActionResult<never> {
  const f = formatError(error)
  return { success: false, error: f.message, fields: f.fields }
}

export async function listProductsAction(filterType?: "retail" | "consumable") {
  try {
    const session = await loadSession()
    return ok(await inventoryService.listProducts(session.workspace.id, filterType))
  } catch (error) {
    return fail(error)
  }
}

export async function getLowStockAlertsAction() {
  try {
    const session = await loadSession()
    return ok(await inventoryService.getLowStockAlerts(session.workspace.id))
  } catch (error) {
    return fail(error)
  }
}

export async function createProductAction(input: any) {
  try {
    const session = await loadSession()
    const parsedInput = createProductSchema.parse(input)
    const product = await inventoryService.createProduct(
      session.workspace.id,
      parsedInput,
      session.user.id
    )
    return ok(product)
  } catch (e) {
    return fail(e)
  }
}

export async function adjustStockAction(input: any) {
  try {
    const session = await loadSession()
    const parsedInput = adjustStockSchema.parse(input)
    const item = await inventoryService.adjustStock(
      session.workspace.id,
      parsedInput,
      session.user.id
    )
    return ok(item)
  } catch (e) {
    return fail(e)
  }
}
