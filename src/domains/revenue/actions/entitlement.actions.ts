"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { requireCapability } from "@/lib/capability"
import { serializeClient } from "@/lib/serialize"

export async function listMembershipPlansAction() {
  try {
    const session = await loadSession()
    const memberships = await db.entitlementBlueprint.findMany({
      where: {
        workspaceId: session.workspace.id,
        type: "membership",
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        benefits: true
      }
    })
    return ok(serializeClient(memberships))
  } catch (error: any) {
    return fail(error)
  }
}

export async function createMembershipPlanAction(data: { name: string, price: number, billingCycle: string, benefits?: any[] }) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:membership.create" })
    const plan = await db.entitlementBlueprint.create({
      data: {
        workspaceId: session.workspace.id,
        type: "membership",
        name: data.name,
        price: data.price,
        billingCycle: data.billingCycle,
        // Simplified for MVP, not creating benefits relations yet
      }
    })
    return ok(serializeClient(plan))
  } catch (error: any) {
    return fail(error)
  }
}

export async function listPackageDefinitionsAction() {
  try {
    const session = await loadSession()
    const packages = await db.entitlementBlueprint.findMany({
      where: {
        workspaceId: session.workspace.id,
        type: "package",
      },
      orderBy: { createdAt: "desc" },
      take: 100
    })
    return ok(serializeClient(packages))
  } catch (error: any) {
    return fail(error)
  }
}

export async function createPackageDefinitionAction(data: { name: string, price: number, validityDays: number, items?: any[] }) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:package.create" })
    const pkg = await db.entitlementBlueprint.create({
      data: {
        workspaceId: session.workspace.id,
        type: "package",
        name: data.name,
        price: data.price,
        validityDays: data.validityDays,
        // Simplified for MVP, not creating benefit items yet
      }
    })
    return ok(serializeClient(pkg))
  } catch (error: any) {
    return fail(error)
  }
}
