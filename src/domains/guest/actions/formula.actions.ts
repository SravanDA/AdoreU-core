"use server"

import { serializeClient } from "@/lib/serialize"
import { ok, fail } from "@/lib/action-result"
import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { z } from "zod"

const createFormulaSchema = z.object({
  customerId: z.string().min(1),
  notes: z.string().optional(),
  components: z.array(z.object({
    inventoryItemId: z.string().min(1),
    quantity: z.number().min(0.01),
    unit: z.string().min(1)
  }))
})

export async function createFormulaAction(data: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:formula.create" })

    const parsed = createFormulaSchema.parse(data)

    const formula = await db.formula.create({
      data: {
        workspaceId: session.workspace.id,
        customerId: parsed.customerId,
        notes: parsed.notes,
        components: {
          create: parsed.components.map(c => ({
            inventoryItemId: c.inventoryItemId,
            quantity: c.quantity,
            unit: c.unit
          }))
        }
      },
      include: { components: true }
    })

    return ok(serializeClient(formula))
  } catch (error: any) {
    return fail(error)
  }
}

export async function getCustomerFormulasAction(customerId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:formula.view" })
    
    const formulas = await db.formula.findMany({
      where: { workspaceId: session.workspace.id, customerId },
      include: {
        components: {
          include: { inventoryItem: { include: { product: { select: { id: true, name: true } } } } }
        }
      },
      orderBy: { createdAt: "desc" }
    })

    return ok(serializeClient(formulas))
  } catch (error: any) {
    return fail(error)
  }
}
