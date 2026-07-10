import { db } from "@/lib/db"
import { PreparedActionService } from "@/domains/intelligence/core/prepared-action.service"

export class InventoryAutomationService {
  /**
   * Scans inventory for items below reorder point and proposes purchase orders.
   * Runs nightly.
   */
  static async checkReorderPoints(workspaceId: string) {
    // Find products with inventory tracking that have a minimum stock point
    const lowProducts = await db.product.findMany({
      where: {
        workspaceId,
        isActive: true,
        inventoryItem: { minStock: { gt: 0 } }
      },
      include: { inventoryItem: true }
    })

    const itemsToOrder = lowProducts.filter(p => {
      if (!p.inventoryItem) return false
      // In MVP, if currentStock <= minStock, we need to order
      // (ignoring pending orders for simplicity)
      return Number(p.inventoryItem.currentStock) <= Number(p.inventoryItem.minStock)
    })

    if (itemsToOrder.length > 0) {
      // Group by supplier if we had suppliers, for now just create one bulk action
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 7)

      await PreparedActionService.propose({
        workspaceId,
        actionType: 'create_purchase_order',
        title: `Reorder ${itemsToOrder.length} Low Stock Items`,
        description: `Inventory scan found ${itemsToOrder.length} products below their minimum reorder point.`,
        confidence: 95,
        reasoning: [
          `Products are below configured minimum stock levels.`
        ],
        actionPayload: {
          items: itemsToOrder.map(p => {
            const current = Number(p.inventoryItem!.currentStock)
            const min = Number(p.inventoryItem!.minStock)
            const target = Number(p.inventoryItem!.maxStock || min * 2)
            return {
              productId: p.id,
              productName: p.name,
              currentStock: current,
              targetStock: target,
              orderQuantity: target - current
            }
          })
        },
        expiresAt
      })
    }

    return itemsToOrder.length
  }
}
