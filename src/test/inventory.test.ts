// AdoreU — Inventory Integrity Tests

import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { db } from "@/lib/db"
import { inventoryService } from "@/domains/inventory/services/inventory.service"
import { purchaseOrderService } from "@/domains/inventory/services/purchase-order.service"
import { inventoryAuditService } from "@/domains/inventory/services/inventory-audit.service"

describe("Inventory Integrity Service Workflows", () => {
  let testWorkspaceId: string
  let testProductId: string

  beforeAll(async () => {
    try {
      // Create a temporary workspace for test isolation
      const workspace = await db.workspace.create({
        data: {
          name: "Test Inventory Salon",
          slug: `test-inventory-salon-${Date.now()}`,
          type: "salon",
          status: "active",
        }
      })
      testWorkspaceId = workspace.id
    } catch (e: any) {
      console.error("Workspace creation failed:", e);
      throw e;
    }

    // Create a product to test with
    const product = await inventoryService.createProduct(testWorkspaceId, {
      name: "Luxury Shampoo 250ml",
      type: "retail",
      price: 1200,
      costPrice: 600,
      initialStock: 10,
    }, "system-test")

    testProductId = product.id
  })

  afterAll(async () => {
    // Clean up workspace (will cascade delete all created items)
    if (testWorkspaceId) {
      await db.purchaseOrder.deleteMany({ where: { workspaceId: testWorkspaceId } })
      await db.inventoryAudit.deleteMany({ where: { workspaceId: testWorkspaceId } })
      await db.workspace.delete({
        where: { id: testWorkspaceId }
      })
    }
  })

  describe("Purchase Orders", () => {
    it("should manage purchase order lifecycle and receive items", async () => {
      // 1. Create a draft Purchase Order
      const po = await purchaseOrderService.createPurchaseOrder(testWorkspaceId, {
        supplierName: "Premium Cosmetics Ltd",
        orderNumber: `PO-${Date.now()}`,
        expectedDate: new Date(),
        notes: "Restock shampoo",
        createdBy: "manager-1",
        items: [
          {
            productId: testProductId,
            quantityOrdered: 20,
            unitCost: 550,
          }
        ]
      })

      expect(po).toBeDefined()
      expect(po.status).toBe("draft")
      expect(Number(po.totalAmount)).toBe(11000) // 20 * 550
      expect(po.items).toHaveLength(1)
      expect(po.items[0].quantityReceived).toBe(0)

      // 2. Mark PO as ordered
      const orderedPo = await purchaseOrderService.markAsOrdered(testWorkspaceId, po.id)
      expect(orderedPo.status).toBe("ordered")

      // 3. Receive partial items
      const partialPo = await purchaseOrderService.receiveItems(testWorkspaceId, po.id, {
        items: [
          {
            productId: testProductId,
            quantityReceived: 8,
          }
        ]
      }, "manager-1")

      expect(partialPo.status).toBe("partially_received")
      expect(partialPo.items[0].quantityReceived).toBe(8)

      // Verify product inventory is updated
      const invItem = await db.inventoryItem.findUnique({
        where: { productId: testProductId }
      })
      expect(Number(invItem?.currentStock)).toBe(18) // 10 initial + 8 received

      // Verify stock movement was logged
      const movements = await db.stockMovement.findMany({
        where: { productId: testProductId, type: "purchase" }
      })
      expect(movements).toHaveLength(1)
      expect(Number(movements[0].quantity)).toBe(8)
      expect(movements[0].sourceType).toBe("PurchaseOrder")
      expect(movements[0].sourceId).toBe(po.id)

      // 4. Receive remaining items (and more to satisfy fully ordered)
      const finalPo = await purchaseOrderService.receiveItems(testWorkspaceId, po.id, {
        items: [
          {
            productId: testProductId,
            quantityReceived: 12,
          }
        ]
      }, "manager-1")

      expect(finalPo.status).toBe("received")
      expect(finalPo.items[0].quantityReceived).toBe(20)

      const invItemFinal = await db.inventoryItem.findUnique({
        where: { productId: testProductId }
      })
      expect(Number(invItemFinal?.currentStock)).toBe(30) // 18 + 12 = 30
    })
  })

  describe("Inventory Audits", () => {
    it("should run inventory audit, submit counts, and adjust stock", async () => {
      // 1. Start audit (snapshots current stock)
      const audit = await inventoryAuditService.startAudit(testWorkspaceId, {
        notes: "Monthly physical stocktake",
        performedBy: "manager-1",
      })

      expect(audit).toBeDefined()
      expect(audit?.status).toBe("in_progress")
      expect(audit?.items).toHaveLength(1)
      expect(Number(audit?.items[0].expectedStock)).toBe(30) // current stock is 30 from PO test
      expect(audit?.items[0].actualStock).toBeNull()

      // 2. Submit physical count with discrepancy (say we physically counted 28, meaning discrepancy of -2)
      const updatedAudit = await inventoryAuditService.submitCounts(testWorkspaceId, audit!.id, {
        items: [
          {
            productId: testProductId,
            actualStock: 28,
          }
        ]
      })

      expect(Number(updatedAudit?.items[0].actualStock)).toBe(28)
      expect(Number(updatedAudit?.items[0].discrepancy)).toBe(-2)

      // 3. Complete the audit to reconcile and apply adjustments
      const completedAudit = await inventoryAuditService.completeAudit(testWorkspaceId, audit!.id)
      expect(completedAudit.status).toBe("completed")
      expect(completedAudit.completedAt).toBeDefined()

      // Verify product stock is updated to physical count (28)
      const invItemAfterAudit = await db.inventoryItem.findUnique({
        where: { productId: testProductId }
      })
      expect(Number(invItemAfterAudit?.currentStock)).toBe(28)

      // Verify adjustment stock movement was logged
      const adjustmentMovements = await db.stockMovement.findMany({
        where: { productId: testProductId, type: "adjustment" }
      })
      expect(adjustmentMovements).toHaveLength(1)
      expect(Number(adjustmentMovements[0].quantity)).toBe(-2)
      expect(adjustmentMovements[0].sourceType).toBe("InventoryAudit")
      expect(adjustmentMovements[0].sourceId).toBe(audit!.id)
    })
  })
})
