"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { inventoryService } from "../services/inventory.service"
import { adjustStockSchema, createProductSchema } from "../validators/inventory.validators"

import { db } from "@/lib/db"

export async function listInventoryItemsAction(page = 1, pageSize = 50) {
  try {
    const session = await loadSession()
    
    const [items, total] = await Promise.all([
      db.inventoryItem.findMany({
        where: { workspaceId: session.workspace.id },
        include: { product: true },
        orderBy: { product: { name: "asc" } },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.inventoryItem.count({
        where: { workspaceId: session.workspace.id }
      })
    ])

    return { success: true, data: serializeClient(items), meta: { total, page, pageSize } }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to list inventory items" }
  }
}

export async function listProductsAction(filterType?: "retail" | "consumable") {
  try {
    const session = await loadSession()
    const products = await inventoryService.listProducts(session.workspace.id, filterType)
    return ok(serializeClient(products))
  } catch (error) {
    return fail(error)
  }
}

export async function getLowStockAlertsAction() {
  try {
    const session = await loadSession()
    return ok(serializeClient(await inventoryService.getLowStockAlerts(session.workspace.id)))
  } catch (error) {
    return fail(error)
  }
}

export async function createProductAction(input: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:product.create" })
    const parsedInput = createProductSchema.parse(input)
    const product = await inventoryService.createProduct(
      session.workspace.id,
      parsedInput,
      session.user.id
    )
    return ok(serializeClient(product))
  } catch (e) {
    return fail(e)
  }
}

export async function adjustStockAction(input: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:stock.adjust" })
    const parsedInput = adjustStockSchema.parse(input)
    const item = await inventoryService.adjustStock(
      session.workspace.id,
      parsedInput,
      session.user.id
    )
    return ok(serializeClient(item))
  } catch (e) {
    return fail(e)
  }
}
