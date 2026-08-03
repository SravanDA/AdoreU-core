import { logger } from "@/lib/logger"
import { eventBus, EventTypes } from "@/lib/events"
import { assetService } from "../services/asset.service"

export function registerAssetEventHandlers() {
  // Listen for membership purchases
  eventBus.on(EventTypes.MEMBERSHIP_PURCHASED, async (event: any) => {
    try {
      const data = event.payload || {}
      await assetService.issueAsset({
        type: "membership",
        entityId: event.entityId || data.membershipId, // the CustomerEntitlement ID
        entityData: data.entityData || data, 
        ownerId: data.ownerId || data.customerId,
        ownerName: data.ownerName || "Guest",
        workspaceId: event.workspaceId,
        salonName: data.salonName || "AdoreU Salon",
        artworkUrlOverride: data.artworkUrl,
      })
      logger.info(`[AssetEngine] Auto-issued membership asset for ${event.entityId}`)
    } catch (err) {
      console.error("[AssetEngine] Failed to issue membership asset:", err)
    }
  })

  // Listen for package purchases
  eventBus.on(EventTypes.PACKAGE_PURCHASED, async (event: any) => {
    try {
      const data = event.payload || {}
      await assetService.issueAsset({
        type: "package",
        entityId: event.entityId || data.packageId,
        entityData: data.entityData || data,
        ownerId: data.ownerId || data.customerId,
        ownerName: data.ownerName || "Guest",
        workspaceId: event.workspaceId,
        salonName: data.salonName || "AdoreU Salon",
      })
      logger.info(`[AssetEngine] Auto-issued package asset for ${event.entityId}`)
    } catch (err) {
      console.error("[AssetEngine] Failed to issue package asset:", err)
    }
  })

  // Listen for asset issued (for external delivery / webhook triggers)
  eventBus.on(EventTypes.ASSET_ISSUED, async (event: any) => {
    const data = event.payload || {}
    // TODO: Wire up WhatsApp or Email delivery here once a provider is configured
    logger.info(`[AssetEngine] Asset issued: ${data.reference}. Ready for delivery.`)
  })
}
