// AdoreU — Purchase Order Service

import { db } from "@/lib/db"
import { CreatePurchaseOrderInput, UpdatePurchaseOrderInput, ReceivePurchaseOrderItemsInput } from "../validators/inventory.validators"

export const purchaseOrderService = {
  async getPurchaseOrder(workspaceId: string, id: string) {
    return db.purchaseOrder.findFirst({
      where: { id, workspaceId },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    })
  },

  async listPurchaseOrders(workspaceId: string) {
    return db.purchaseOrder.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    })
  },

  async createPurchaseOrder(workspaceId: string, input: CreatePurchaseOrderInput) {
    return db.$transaction(async (tx) => {
      // Calculate totalAmount
      const totalAmount = input.items.reduce((sum, item) => {
        return sum + (item.quantityOrdered * item.unitCost)
      }, 0)

      // Create purchase order
      const purchaseOrder = await tx.purchaseOrder.create({
        data: {
          workspaceId,
          supplierName: input.supplierName,
          orderNumber: input.orderNumber,
          expectedDate: input.expectedDate,
          notes: input.notes,
          createdBy: input.createdBy,
          totalAmount,
          status: "draft",
          items: {
            create: input.items.map(item => ({
              productId: item.productId,
              quantityOrdered: item.quantityOrdered,
              unitCost: item.unitCost,
            }))
          }
        },
        include: {
          items: true
        }
      })

      return purchaseOrder
    })
  },

  async updatePurchaseOrder(workspaceId: string, purchaseOrderId: string, input: UpdatePurchaseOrderInput) {
    return db.$transaction(async (tx) => {
      const po = await tx.purchaseOrder.findFirst({
        where: { id: purchaseOrderId, workspaceId },
        include: { items: true }
      })

      if (!po) {
        throw new Error("Purchase order not found")
      }

      if (po.status !== "draft" && po.status !== "ordered") {
        throw new Error(`Cannot update a purchase order in ${po.status} status`)
      }

      // If items are provided, replace them
      if (input.items) {
        // Delete existing items
        await tx.purchaseOrderItem.deleteMany({
          where: { purchaseOrderId }
        })

        // Create new items and recalculate total
        const totalAmount = input.items.reduce((sum, item) => {
          return sum + (item.quantityOrdered * item.unitCost)
        }, 0)

        const updatedPo = await tx.purchaseOrder.update({
          where: { id: purchaseOrderId },
          data: {
            supplierName: input.supplierName !== undefined ? input.supplierName : po.supplierName,
            orderNumber: input.orderNumber !== undefined ? input.orderNumber : po.orderNumber,
            expectedDate: input.expectedDate !== undefined ? input.expectedDate : po.expectedDate,
            notes: input.notes !== undefined ? input.notes : po.notes,
            totalAmount,
            items: {
              create: input.items.map(item => ({
                productId: item.productId,
                quantityOrdered: item.quantityOrdered,
                unitCost: item.unitCost,
              }))
            }
          },
          include: {
            items: true
          }
        })

        return updatedPo
      } else {
        // Just update basic fields
        const updatedPo = await tx.purchaseOrder.update({
          where: { id: purchaseOrderId },
          data: {
            supplierName: input.supplierName !== undefined ? input.supplierName : po.supplierName,
            orderNumber: input.orderNumber !== undefined ? input.orderNumber : po.orderNumber,
            expectedDate: input.expectedDate !== undefined ? input.expectedDate : po.expectedDate,
            notes: input.notes !== undefined ? input.notes : po.notes,
          },
          include: {
            items: true
          }
        })

        return updatedPo
      }
    })
  },

  async markAsOrdered(workspaceId: string, purchaseOrderId: string) {
    const po = await db.purchaseOrder.findFirst({
      where: { id: purchaseOrderId, workspaceId }
    })

    if (!po) {
      throw new Error("Purchase order not found")
    }

    if (po.status !== "draft") {
      throw new Error(`Can only mark draft purchase orders as ordered (current status: ${po.status})`)
    }

    return db.purchaseOrder.update({
      where: { id: purchaseOrderId },
      data: { status: "ordered" },
      include: { items: true }
    })
  },

  async receiveItems(workspaceId: string, purchaseOrderId: string, input: ReceivePurchaseOrderItemsInput, performedBy: string) {
    return db.$transaction(async (tx) => {
      const po = await tx.purchaseOrder.findFirst({
        where: { id: purchaseOrderId, workspaceId },
        include: { items: true }
      })

      if (!po) {
        throw new Error("Purchase order not found")
      }

      if (po.status !== "ordered" && po.status !== "partially_received") {
        throw new Error(`Cannot receive items for a purchase order in ${po.status} status`)
      }

      // Loop through items in input
      for (const receiveItem of input.items) {
        const poItem = po.items.find(item => item.productId === receiveItem.productId)
        if (!poItem) {
          throw new Error(`Product ${receiveItem.productId} is not part of this purchase order`)
        }

        const quantityReceivedIncrement = receiveItem.quantityReceived
        if (quantityReceivedIncrement <= 0) {
          continue
        }

        // 1. Update purchase order item quantityReceived
        const newQuantityReceived = poItem.quantityReceived + quantityReceivedIncrement
        await tx.purchaseOrderItem.update({
          where: { id: poItem.id },
          data: { quantityReceived: newQuantityReceived }
        })

        // 2. Add to InventoryItem currentStock
        const inventoryItem = await tx.inventoryItem.findUnique({
          where: { productId: receiveItem.productId }
        })

        if (!inventoryItem) {
          // If no inventory item exists, create one
          await tx.inventoryItem.create({
            data: {
              workspaceId,
              productId: receiveItem.productId,
              currentStock: quantityReceivedIncrement,
              minStock: 0,
            }
          })
        } else {
          await tx.inventoryItem.update({
            where: { id: inventoryItem.id },
            data: {
              currentStock: Number(inventoryItem.currentStock) + quantityReceivedIncrement
            }
          })
        }

        // 3. Create StockMovement (type: purchase)
        await tx.stockMovement.create({
          data: {
            workspaceId,
            productId: receiveItem.productId,
            type: "purchase",
            quantity: quantityReceivedIncrement,
            sourceType: "PurchaseOrder",
            sourceId: purchaseOrderId,
            note: `Received from PO #${po.orderNumber}`,
            performedBy,
          }
        })
      }

      // Reload the PO and items to evaluate final status
      const updatedPoItems = await tx.purchaseOrderItem.findMany({
        where: { purchaseOrderId }
      })

      let allFullyReceived = true
      let anyReceived = false

      for (const item of updatedPoItems) {
        if (item.quantityReceived > 0) {
          anyReceived = true
        }
        if (item.quantityReceived < item.quantityOrdered) {
          allFullyReceived = false
        }
      }

      let finalStatus: "ordered" | "partially_received" | "received" = "ordered"
      if (allFullyReceived) {
        finalStatus = "received"
      } else if (anyReceived) {
        finalStatus = "partially_received"
      }

      const receivedDate = (finalStatus === "received" || finalStatus === "partially_received") ? new Date() : po.receivedDate

      const finalPo = await tx.purchaseOrder.update({
        where: { id: purchaseOrderId },
        data: {
          status: finalStatus,
          receivedDate,
        },
        include: {
          items: true
        }
      })

      return finalPo
    })
  },

  async cancelPurchaseOrder(workspaceId: string, purchaseOrderId: string) {
    const po = await db.purchaseOrder.findFirst({
      where: { id: purchaseOrderId, workspaceId }
    })

    if (!po) {
      throw new Error("Purchase order not found")
    }

    if (po.status !== "draft" && po.status !== "ordered") {
      throw new Error(`Cannot cancel a purchase order in ${po.status} status`)
    }

    return db.purchaseOrder.update({
      where: { id: purchaseOrderId },
      data: { status: "cancelled" },
      include: { items: true }
    })
  }
}
