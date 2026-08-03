"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { inventoryService } from "../services/inventory.service"
import { purchaseOrderService } from "../services/purchase-order.service"
import { inventoryAuditService } from "../services/inventory-audit.service"
import { 
  adjustStockSchema, 
  createProductSchema,
  createPurchaseOrderSchema,
  updatePurchaseOrderSchema,
  receivePurchaseOrderItemsSchema,
  startInventoryAuditSchema,
  submitAuditCountsSchema,
} from "../validators/inventory.validators"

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

// --- Purchase Order Actions ---

export async function listPurchaseOrdersAction() {
  try {
    const session = await loadSession()
    const orders = await purchaseOrderService.listPurchaseOrders(session.workspace.id)
    return ok(serializeClient(orders))
  } catch (error) { return fail(error) }
}

export async function getPurchaseOrderAction(id: string) {
  try {
    const session = await loadSession()
    const order = await purchaseOrderService.getPurchaseOrder(session.workspace.id, id)
    if (!order) return fail(new Error("Purchase order not found"))
    return ok(serializeClient(order))
  } catch (error) { return fail(error) }
}

export async function createPurchaseOrderAction(input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:purchase_order.create" })
    const parsed = createPurchaseOrderSchema.parse({ ...(input as any), createdBy: session.user.id })
    const order = await purchaseOrderService.createPurchaseOrder(session.workspace.id, parsed)
    return ok(serializeClient(order))
  } catch (error) { return fail(error) }
}

export async function updatePurchaseOrderAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:purchase_order.update" })
    const parsed = updatePurchaseOrderSchema.parse(input)
    const order = await purchaseOrderService.updatePurchaseOrder(session.workspace.id, id, parsed)
    return ok(serializeClient(order))
  } catch (error) { return fail(error) }
}

export async function markPurchaseOrderAsOrderedAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:purchase_order.update" })
    const order = await purchaseOrderService.markAsOrdered(session.workspace.id, id)
    return ok(serializeClient(order))
  } catch (error) { return fail(error) }
}

export async function receivePurchaseOrderItemsAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:stock.adjust" })
    const parsed = receivePurchaseOrderItemsSchema.parse(input)
    const order = await purchaseOrderService.receiveItems(session.workspace.id, id, parsed, session.user.id)
    return ok(serializeClient(order))
  } catch (error) { return fail(error) }
}

export async function cancelPurchaseOrderAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:purchase_order.update" })
    const order = await purchaseOrderService.cancelPurchaseOrder(session.workspace.id, id)
    return ok(serializeClient(order))
  } catch (error) { return fail(error) }
}

// --- Inventory Audit (Stocktake) Actions ---

export async function listAuditsAction() {
  try {
    const session = await loadSession()
    const audits = await inventoryAuditService.listAudits(session.workspace.id)
    return ok(serializeClient(audits))
  } catch (error) { return fail(error) }
}

export async function getAuditAction(id: string) {
  try {
    const session = await loadSession()
    const audit = await inventoryAuditService.getAudit(session.workspace.id, id)
    if (!audit) return fail(new Error("Audit not found"))
    return ok(serializeClient(audit))
  } catch (error) { return fail(error) }
}

export async function startAuditAction(input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:stock.adjust" })
    const parsed = startInventoryAuditSchema.parse({ ...(input as any), performedBy: session.user.id })
    const audit = await inventoryAuditService.startAudit(session.workspace.id, parsed)
    return ok(serializeClient(audit))
  } catch (error) { return fail(error) }
}

export async function submitAuditCountsAction(auditId: string, input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:stock.adjust" })
    const parsed = submitAuditCountsSchema.parse(input)
    const audit = await inventoryAuditService.submitCounts(session.workspace.id, auditId, parsed)
    return ok(serializeClient(audit))
  } catch (error) { return fail(error) }
}

export async function completeAuditAction(auditId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:stock.adjust" })
    const audit = await inventoryAuditService.completeAudit(session.workspace.id, auditId)
    return ok(serializeClient(audit))
  } catch (error) { return fail(error) }
}

export async function cancelAuditAction(auditId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "catalog:stock.adjust" })
    const audit = await inventoryAuditService.cancelAudit(session.workspace.id, auditId)
    return ok(serializeClient(audit))
  } catch (error) { return fail(error) }
}

// --- Suppliers Action (Derived) ---

export async function listSuppliersAction() {
  try {
    const session = await loadSession()
    const wId = session.workspace.id

    const [orders, products] = await Promise.all([
      db.purchaseOrder.findMany({
        where: { workspaceId: wId },
        select: { supplierName: true, totalAmount: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      }),
      db.product.findMany({
        where: { workspaceId: wId, deletedAt: null, supplier: { not: null } },
        select: { supplier: true },
      }),
    ])

    // Aggregate by supplier name
    const supplierMap = new Map<string, { orderCount: number; totalOrdered: number; lastOrderDate: Date | null; productCount: number }>()

    for (const order of orders) {
      const name = order.supplierName
      const existing = supplierMap.get(name) || { orderCount: 0, totalOrdered: 0, lastOrderDate: null, productCount: 0 }
      existing.orderCount++
      existing.totalOrdered += Number(order.totalAmount)
      if (!existing.lastOrderDate || order.createdAt > existing.lastOrderDate) {
        existing.lastOrderDate = order.createdAt
      }
      supplierMap.set(name, existing)
    }

    for (const product of products) {
      if (!product.supplier) continue
      const existing = supplierMap.get(product.supplier) || { orderCount: 0, totalOrdered: 0, lastOrderDate: null, productCount: 0 }
      existing.productCount++
      supplierMap.set(product.supplier, existing)
    }

    const suppliers = Array.from(supplierMap.entries()).map(([name, data]) => ({
      name,
      ...data,
    }))

    return ok(serializeClient(suppliers))
  } catch (error) { return fail(error) }
}

export async function listStockMovementsAction() {
  try {
    const session = await loadSession()
    const movements = await db.stockMovement.findMany({
      where: { workspaceId: session.workspace.id },
      orderBy: { createdAt: "desc" },
      take: 100, // Limit to recent 100 for performance
      include: {
        product: { select: { name: true, type: true } },
      }
    })
    return ok(serializeClient(movements))
  } catch (error) { return fail(error) }
}
