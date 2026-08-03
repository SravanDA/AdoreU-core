import { eventBus, EventTypes } from "@/lib/events"
import { db } from "@/lib/db"

export function registerInventoryListeners() {
  // When stock drops below threshold, notify workspace owners
  eventBus.on(EventTypes.STOCK_LOW_ALERT, async (event: any) => {
    try {
      const item = await db.inventoryItem.findUnique({
        where: { id: event.entityId },
        include: { product: true }
      })
      if (!item) return

      const owners = await db.teamMember.findMany({
        where: { workspaceId: event.workspaceId, roleLegacy: "owner" }
      })

      for (const owner of owners) {
        if (owner.userId) {
          await db.notification.create({
            data: {
              workspaceId: event.workspaceId,
              userId: owner.userId,
              type: "alert",
              title: "Low Stock Alert",
              body: `${item.product.name} is running low (${Number(item.currentStock)} remaining, minimum: ${Number(item.minStock)}).`,
              actionUrl: `/operations/inventory`
            }
          })
        }
      }
    } catch (err) {
      console.error("[Inventory Listener] Failed to notify low stock:", err)
    }
  })

  // When product is consumed during service, log to audit trail
  eventBus.on(EventTypes.PRODUCT_CONSUMED, async (event: any) => {
    try {
      await db.auditLog.create({
        data: {
          workspaceId: event.workspaceId,
          entityType: "inventory_item",
          entityId: event.entityId,
          action: "product_consumed",
          newValue: JSON.stringify(event.payload),
          performedBy: event.performedBy || "system"
        }
      })
    } catch (err) {
      console.error("[Inventory Listener] Failed to log consumption:", err)
    }
  })
}
