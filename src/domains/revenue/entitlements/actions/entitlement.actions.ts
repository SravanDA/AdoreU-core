"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"

import { serializeClient } from "@/lib/serialize"

export async function listEntitlementBlueprintsAction() {
  try {
    const session = await loadSession()
    const blueprints = await db.entitlementBlueprint.findMany({
      where: {
        isActive: true,
        workspaceId: session.workspace.id
      },
      include: {
        benefits: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    return { success: true, data: serializeClient(blueprints) }
  } catch (error: any) {
    console.error("Failed to list entitlement blueprints", error)
    return { success: false, error: error.message }
  }
}

export async function getCustomerEntitlementsAction(customerId: string) {
  try {
    await loadSession()
    const entitlements = await db.customerEntitlement.findMany({
      where: {
        ownerId: customerId,
        status: "active"
      },
      include: {
        blueprint: {
          include: {
            benefits: true
          }
        },
        ledger: true,
        beneficiaries: true
      }
    })
    return { success: true, data: serializeClient(entitlements) }
  } catch (error: any) {
    console.error("Failed to get customer entitlements", error)
    return { success: false, error: error.message }
  }
}
