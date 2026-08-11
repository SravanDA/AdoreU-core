// AdoreU — Inventory Service

import { db } from "@/lib/db"
import { eventBus, EventTypes } from "@/lib/events"
import { AdjustStockInput, CreateProductInput } from "../validators/inventory.validators"

export class NegativeInventoryError extends Error {
  constructor(public productName: string, public requested: number, public current: number) {
    super(`Cannot consume ${requested}. Only ${current} remaining of ${productName}.`)
    this.name = "NegativeInventoryError"
  }
}

export const inventoryService = {
  async listProducts(workspaceId: string, filterType?: "retail" | "consumable") {
    return db.product.findMany({
      where: {
        workspaceId,
        deletedAt: null,
        ...(filterType ? { type: filterType } : {}),
      },
      include: {
        inventoryItem: true,
        category: true,
      },
      orderBy: { name: "asc" }
    })
  },

  async getLowStockAlerts(workspaceId: string) {
    const products = await db.product.findMany({
      where: { workspaceId, deletedAt: null },
      include: { inventoryItem: true },
    })

    return products.filter((p) => {
      if (!p.inventoryItem) return false
      return Number(p.inventoryItem.currentStock) <= Number(p.inventoryItem.minStock)
    })
  },

  async createProduct(workspaceId: string, input: CreateProductInput, performedBy?: string) {
    return db.$transaction(async (tx) => {
      const { initialStock, ...productData } = input
      const product = await tx.product.create({
        data: {
          workspaceId,
          ...productData,
        }
      })

      // Always create an inventory item tracking for it
      await tx.inventoryItem.create({
        data: {
          workspaceId,
          productId: product.id,
          currentStock: input.initialStock || 0,
          minStock: 0,
        }
      })

      if (input.initialStock && input.initialStock > 0) {
        await tx.stockMovement.create({
          data: {
            workspaceId,
            productId: product.id,
            type: "opening_stock",
            quantity: input.initialStock,
            sourceType: "OpeningStock",
            sourceId: product.id,
            note: "Initial stock load",
            performedBy,
          }
        })
      }

      return product
    })
  },

  async adjustStock(workspaceId: string, input: AdjustStockInput, performedBy?: string, overrideNegative = false) {
    const result = await db.$transaction(async (tx) => {
      const item = await tx.inventoryItem.findUnique({
        where: { productId: input.productId },
        include: { product: true }
      })

      if (!item || item.workspaceId !== workspaceId) {
        throw new Error("Inventory item not found")
      }

      const newStock = Number(item.currentStock) + input.quantity

      if (newStock < 0 && !overrideNegative) {
        throw new NegativeInventoryError(item.product.name, Math.abs(input.quantity), Number(item.currentStock))
      }

      // 2. Record the movement
      await tx.stockMovement.create({
        data: {
          workspaceId,
          productId: input.productId,
          type: input.type,
          quantity: input.quantity,
          note: input.note,
          performedBy,
          sourceType: input.sourceType || "ManualAdjustment",
          sourceId: input.sourceId,
        }
      })

      // 3. Update the aggregate stock
      const updatedItem = await tx.inventoryItem.update({
        where: { id: item.id },
        data: { currentStock: newStock }
      })

      return { updatedItem, product: item.product }
    })

    // Emit STOCK_ADJUSTED event
    await eventBus.emit(EventTypes.STOCK_ADJUSTED, {
      type: EventTypes.STOCK_ADJUSTED,
      workspaceId,
      entityType: "product",
      entityId: input.productId,
      timestamp: new Date(),
      performedBy,
      payload: { type: input.type, quantity: input.quantity, newStock: Number(result.updatedItem.currentStock) },
    })

    // Auto-detect low stock threshold crossing
    if (Number(result.updatedItem.currentStock) <= Number(result.updatedItem.minStock) && input.quantity < 0) {
      await eventBus.emit(EventTypes.STOCK_LOW_ALERT, {
        type: EventTypes.STOCK_LOW_ALERT,
        workspaceId,
        entityType: "product",
        entityId: input.productId,
        timestamp: new Date(),
        performedBy,
        payload: { productName: result.product.name, currentStock: Number(result.updatedItem.currentStock), minStock: Number(result.updatedItem.minStock) },
      })
    }

    return result.updatedItem
  },

  async consumeForService(workspaceId: string, appointmentId: string, performedBy?: string, overrideNegative = false) {
    // When appointment is COMPLETED, deduct consumable stock
    return db.$transaction(async (tx) => {
      // Find the appointment and its services
      const appointment = await tx.appointment.findFirst({
        where: { id: appointmentId, workspaceId },
        include: {
          appointmentServices: {
            include: {
              service: {
                include: {
                  serviceProducts: true
                }
              }
            }
          }
        }
      })

      if (!appointment) return

      // Aggregate all products to consume
      const consumptionMap = new Map<string, number>()
      
      for (const as of appointment.appointmentServices) {
        for (const sp of as.service.serviceProducts) {
          const qty = Number(sp.quantityConsumed)
          const current = consumptionMap.get(sp.productId) || 0
          consumptionMap.set(sp.productId, current + qty)
        }
      }

      // Record movements and update stock
      for (const [productId, qty] of consumptionMap.entries()) {
        const item = await tx.inventoryItem.findUnique({ 
          where: { productId },
          include: { product: true }
        })
        if (!item) continue

        const newStock = Number(item.currentStock) - qty
        if (newStock < 0 && !overrideNegative) {
          throw new NegativeInventoryError(item.product.name, qty, Number(item.currentStock))
        }

        await tx.stockMovement.create({
          data: {
            workspaceId,
            productId,
            type: "consumption",
            quantity: -qty, // deduct
            sourceType: "Appointment",
            sourceId: appointmentId,
            note: `Auto-consumed for appointment ${appointmentId}`,
            performedBy,
          }
        })

        await tx.inventoryItem.update({
          where: { id: item.id },
          data: { currentStock: newStock }
        })
      }
    })
  },

  async consumeForInvoice(workspaceId: string, invoiceId: string, performedBy?: string, overrideNegative = false, tx: any = db) {
    console.log("consumeForInvoice START", invoiceId);
    const invoice = await tx.invoice.findUnique({
      where: { id: invoiceId, workspaceId },
      include: { items: true }
    })
    console.log("consumeForInvoice found invoice", invoice?.id);

    if (!invoice) return

    const consumptionMap = new Map<string, number>()

    for (const item of invoice.items) {
      if (item.itemType === "service") {
        console.log("consumeForInvoice checking service item", item.itemId);
        // Fetch the service's products
        const serviceProducts = await tx.serviceProduct.findMany({
          where: { serviceId: item.itemId, workspaceId }
        })
        console.log("consumeForInvoice serviceProducts:", serviceProducts.length);
        
        for (const sp of serviceProducts) {
          // Multiply the consumed quantity per service by the invoice quantity!
          const qty = Number(sp.quantityConsumed) * item.quantity
          const current = consumptionMap.get(sp.productId) || 0
          consumptionMap.set(sp.productId, current + qty)
        }
      }
    }

    console.log("consumeForInvoice consumptionMap entries:", consumptionMap.size);
    for (const [productId, qty] of consumptionMap.entries()) {
      console.log("consumeForInvoice finding inventoryItem for productId", productId);
      const item = await tx.inventoryItem.findUnique({ 
        where: { productId },
        include: { product: true }
      })
      if (!item) {
        console.log("consumeForInvoice inventoryItem NOT FOUND");
        continue
      }

      console.log("consumeForInvoice updating inventoryItem", item.id);
      const newStock = Number(item.currentStock) - qty
      if (newStock < 0 && !overrideNegative) {
        throw new NegativeInventoryError(item.product.name, qty, Number(item.currentStock))
      }

      await tx.stockMovement.create({
        data: {
          workspaceId,
          productId,
          type: "consumption",
          quantity: -qty, // deduct
          sourceType: "Invoice",
          sourceId: invoiceId,
          note: `Auto-consumed for invoice ${invoiceId}`,
          performedBy,
        }
      })

      await tx.inventoryItem.update({
        where: { id: item.id },
        data: { currentStock: newStock }
      })
    }
  },

  async recordRetailSale(workspaceId: string, invoiceId: string, productId: string, quantity: number, performedBy?: string, overrideNegative = false, tx: any = db) {
    const item = await tx.inventoryItem.findUnique({ 
      where: { productId },
      include: { product: true } 
    })
    if (!item) return

    const newStock = Number(item.currentStock) - quantity
    if (newStock < 0 && !overrideNegative) {
      throw new NegativeInventoryError(item.product.name, quantity, Number(item.currentStock))
    }

    await tx.stockMovement.create({
      data: {
        workspaceId,
        productId,
        type: "sale",
        quantity: -quantity, // deduct
        sourceType: "Invoice",
        sourceId: invoiceId,
        note: `Retail sale on invoice ${invoiceId}`,
        performedBy,
      }
    })

    await tx.inventoryItem.update({
      where: { id: item.id },
      data: { currentStock: newStock }
    })
  },

  async returnRetailSale(workspaceId: string, invoiceId: string, productId: string, quantity: number, performedBy?: string, tx: any = db) {
    const item = await tx.inventoryItem.findUnique({ 
      where: { productId },
      include: { product: true } 
    })
    if (!item) return

    const newStock = Number(item.currentStock) + quantity

    await tx.stockMovement.create({
      data: {
        workspaceId,
        productId,
        type: "return",
        quantity: quantity, // add back
        sourceType: "Refund",
        sourceId: invoiceId,
        note: `Returned retail sale from invoice ${invoiceId}`,
        performedBy,
      }
    })

    await tx.inventoryItem.update({
      where: { id: item.id },
      data: { currentStock: newStock }
    })
  }
}
