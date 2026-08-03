"use server"

import { loadSession } from "@/lib/session"
import { formatError } from "@/lib/errors"
import { db } from "@/lib/db"
import { requireCapability } from "@/lib/capability"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

function ok<T>(data: T): ActionResult<T> { return { success: true, data } }
function fail(error: unknown): ActionResult<never> {
  const f = formatError(error)
  return { success: false, error: f.message, fields: f.fields }
}

export async function listPurchaseOrdersAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "inventory.view" })
    
    const orders = await db.purchaseOrder.findMany({
      where: { workspaceId: session.workspace.id },
      include: {
        items: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    
    return ok(JSON.parse(JSON.stringify(orders)))
  } catch (e) {
    return fail(e)
  }
}

export async function createPurchaseOrderAction(supplierName: string, items: Array<{ productId: string; quantityOrdered: number; unitCost: number }>) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "inventory.edit" })
    
    const orderNumber = `PO-${Math.floor(1000 + Math.random() * 9000)}`
    const totalAmount = items.reduce((sum, i) => sum + (i.quantityOrdered * i.unitCost), 0)

    const po = await db.purchaseOrder.create({
      data: {
        workspaceId: session.workspace.id,
        supplierName,
        orderNumber,
        status: "draft",
        totalAmount,
        createdBy: session.user.id,
        items: {
          create: items.map(i => ({
            productId: i.productId,
            quantityOrdered: i.quantityOrdered,
            unitCost: i.unitCost
          }))
        }
      }
    })
    return ok(JSON.parse(JSON.stringify(po)))
  } catch (e) {
    return fail(e)
  }
}

export async function submitPurchaseOrderAction(poId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "inventory.edit" })
    
    const po = await db.purchaseOrder.update({
      where: { id: poId, workspaceId: session.workspace.id },
      data: { status: "ordered" }
    })
    return ok(JSON.parse(JSON.stringify(po)))
  } catch (e) {
    return fail(e)
  }
}

export async function receivePurchaseOrderAction(poId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "inventory.edit" })
    
    // In a transaction: mark received and increment stock
    const result = await db.$transaction(async (tx) => {
      const po = await tx.purchaseOrder.findUnique({
        where: { id: poId, workspaceId: session.workspace.id },
        include: { items: true }
      })
      
      if (!po) throw new Error("PO not found")
      if (po.status === "received") throw new Error("Already received")

      const updatedPo = await tx.purchaseOrder.update({
        where: { id: poId },
        data: { 
          status: "received", 
          receivedDate: new Date(),
          items: {
            updateMany: po.items.map(i => ({
              where: { id: i.id },
              data: { quantityReceived: i.quantityOrdered }
            }))
          }
        }
      })

      // Update inventory items
      for (const item of po.items) {
        const invItem = await tx.inventoryItem.findUnique({ where: { productId: item.productId } })
        if (invItem) {
          await tx.inventoryItem.update({
            where: { id: invItem.id },
            data: { currentStock: { increment: item.quantityOrdered } }
          })
          
          await tx.stockMovement.create({
            data: {
              workspaceId: session.workspace.id,
              productId: item.productId,
              type: "purchase",
              quantity: item.quantityOrdered,
              note: `PO Received: ${po.orderNumber}`,
              performedBy: session.user.id
            }
          })
        }
      }
      return updatedPo
    })
    
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) {
    return fail(e)
  }
}
