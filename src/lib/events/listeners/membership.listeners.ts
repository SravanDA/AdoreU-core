import { eventBus, EventTypes } from "@/lib/events"

import { db } from "@/lib/db"

export function registerMembershipListeners() {
  eventBus.on(EventTypes.MEMBERSHIP_PURCHASED, async (payload: any) => {
    try {
      const entitlement = await db.customerEntitlement.findUnique({
        where: { id: payload.entityId },
        include: { owner: true, blueprint: true }
      })
      if (!entitlement) return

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
              title: "New Membership",
              body: `${entitlement.owner.fullName} purchased the ${entitlement.blueprint.name} membership.`,
              actionUrl: `/customers/${entitlement.ownerId}`
            }
          })
        }
      }
    } catch (err) {
      console.error("[Membership Purchase Listener Error]", err)
    }
  })

  eventBus.on(EventTypes.MEMBERSHIP_EXPIRED, async (payload: any) => {
    try {
      const entitlement = await db.customerEntitlement.findUnique({
        where: { id: payload.entityId },
        include: { owner: true, blueprint: true }
      })
      if (!entitlement) return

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
              type: "alert",
              title: "Membership Expired",
              body: `${entitlement.owner.fullName}'s ${entitlement.blueprint.name} membership has expired.`,
              actionUrl: `/customers/${entitlement.ownerId}`
            }
          })
        }
      }
    } catch (err) {
      console.error("[Membership Expiration Listener Error]", err)
    }
  })

  eventBus.on(EventTypes.MEMBERSHIP_BENEFIT_APPLIED, async (payload: any) => {
    try {
      const { entitlementService } = await import("@/domains/revenue/entitlements/services/entitlement.service");
      await entitlementService.redeemMembershipBenefit(
        payload.workspaceId,
        payload.entityId, // This is the customerMembershipId
        payload.payload.benefitId,
        payload.payload.invoiceId
      )
    } catch (err) {
      console.error("[Membership Benefit Applied Listener Error] Failed to deduct benefit:", err)
    }
  })
}
