import { eventBus, EventTypes } from "@/lib/events"

import { db } from "@/lib/db"

export function registerPackageListeners() {
  eventBus.on(EventTypes.PACKAGE_PURCHASED, async (payload: any) => {
    try {
      const pkg = await db.customerEntitlement.findUnique({
        where: { id: payload.entityId },
        include: { owner: true, blueprint: true }
      })
      if (!pkg) return

      // Notify owner or managers
      const staffToNotify = await db.teamMember.findMany({
        where: { workspaceId: payload.workspaceId, roleLegacy: "owner" }
      })
      
      for (const staff of staffToNotify) {
        if (staff.userId) {
          await db.notification.create({
            data: {
              workspaceId: payload.workspaceId,
              userId: staff.userId,
              type: "success",
              title: "New Package Sold",
              body: `${pkg.owner.fullName} purchased the ${pkg.blueprint.name} package.`,
              actionUrl: `/customers/${pkg.owner.id}`
            }
          })
        }
      }
    } catch (e) {
      console.error("[Listeners] Error handling PACKAGE_PURCHASED", e)
    }
  })

  eventBus.on(EventTypes.PACKAGE_EXHAUSTED, async (payload: any) => {
    try {
      const pkg = await db.customerEntitlement.findUnique({
        where: { id: payload.entityId },
        include: { owner: true, blueprint: true }
      })
      if (!pkg) return

      // Notify owner or managers
      const staffToNotify = await db.teamMember.findMany({
        where: { workspaceId: payload.workspaceId, roleLegacy: "owner" }
      })
      
      for (const staff of staffToNotify) {
        if (staff.userId) {
          await db.notification.create({
            data: {
              workspaceId: payload.workspaceId,
              userId: staff.userId,
              type: "info",
              title: "Package Exhausted",
              body: `${pkg.owner.fullName} has used all sessions in their ${pkg.blueprint.name} package.`,
              actionUrl: `/customers/${pkg.ownerId}`
            }
          })
        }
      }
    } catch (err) {
      console.error("[Package Exhausted Listener Error]", err)
    }
  })

  eventBus.on(EventTypes.PACKAGE_REDEEMED, async (payload: any) => {
    try {
      const { entitlementService } = await import("@/domains/revenue/entitlements/services/entitlement.service");
      await entitlementService.redeemPackageSession(
        payload.workspaceId,
        payload.entityId, // This is the customerPackageId
        payload.payload.serviceId,
        payload.payload.invoiceId
      )
    } catch (err) {
      console.error("[Package Redeemed Listener Error] Failed to deduct session:", err)
      // Ideally this should trigger an alert or a retry mechanism
    }
  })
}
