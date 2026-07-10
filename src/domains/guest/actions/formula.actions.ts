"use server"

import { serializeClient } from "@/lib/serialize"


import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"

export async function createFormulaAction(data: {
  customerId: string
  notes?: string
  components: { inventoryItemId: string; quantity: number; unit: string }[]
}) {
  try {
    const session = await loadSession()

    const formula = await db.formula.create({
      data: {
        workspaceId: session.workspace.id,
        customerId: data.customerId,
        notes: data.notes,
        components: {
          create: data.components.map(c => ({
            inventoryItemId: c.inventoryItemId,
            quantity: c.quantity,
            unit: c.unit
          }))
        }
      },
      include: { components: true }
    })

    return { success: true, data: formula }
  } catch (error: any) {
    console.error("[CreateFormula] Error:", error)
    return { success: false, error: error.message || "Failed to create formula" }
  }
}

export async function getCustomerFormulasAction(customerId: string) {
  try {
    const session = await loadSession()
    
    const formulas = await db.formula.findMany({
      where: { workspaceId: session.workspace.id, customerId },
      include: {
        components: {
          include: { inventoryItem: { include: { product: { select: { id: true, name: true } } } } }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    // Serialize decimal values
    return { success: true, data: serializeClient(formulas) }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to get formulas" }
  }
}
