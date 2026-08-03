import { SellableAssetType, AssetTemplateConfig, PlaceholderResolver, AssetSnapshot } from "../types/asset.types"
import { assetRepository } from "../repositories/asset.repository"
import { membershipTemplate } from "../templates/membership.template"
import { packageTemplate } from "../templates/package.template"
import { walletTemplate } from "../templates/wallet.template"
import { giftVoucherTemplate } from "../templates/gift-voucher.template"
import { membershipResolver } from "./resolvers/membership.resolver"
import { packageResolver } from "./resolvers/package.resolver"
import { walletResolver } from "./resolvers/wallet.resolver"
import { giftVoucherResolver } from "./resolvers/gift-voucher.resolver"
import { publishEvent, EventTypes } from "@/lib/events"

// Mapping of types to their default templates and resolvers
const engineConfig: Record<SellableAssetType, { template: AssetTemplateConfig, resolver: PlaceholderResolver }> = {
  membership: { template: membershipTemplate, resolver: membershipResolver },
  package: { template: packageTemplate, resolver: packageResolver },
  prepaid_wallet: { template: walletTemplate, resolver: walletResolver },
  gift_voucher: { template: giftVoucherTemplate, resolver: giftVoucherResolver },
}

export const assetService = {
  /**
   * Generates a sequential reference code
   */
  generateReference(type: SellableAssetType, workspaceId: string): string {
    const prefixMap = {
      membership: "MEM",
      package: "PKG",
      prepaid_wallet: "WLT",
      gift_voucher: "GFT"
    }
    const prefix = prefixMap[type]
    const year = new Date().getFullYear()
    const random = Math.floor(10000 + Math.random() * 90000) // simple random 5 digit for now
    return `${prefix}-${year}-${random}`
  },

  /**
   * The core issuance engine. 
   * Takes business data, resolves it into text placeholders, captures the visual template snapshot,
   * and persists the IssuedAsset.
   */
  async issueAsset(params: {
    type: SellableAssetType
    entityId: string
    entityData: any
    ownerId: string
    ownerName: string
    workspaceId: string
    salonName: string
    expiresAt?: Date | null
    artworkUrlOverride?: string | null
  }) {
    const config = engineConfig[params.type]
    if (!config) throw new Error(`Unsupported asset type: ${params.type}`)

    const reference = this.generateReference(params.type, params.workspaceId)
    
    // 1. Resolve placeholders using the sellable's specific logic
    const placeholders = config.resolver.resolve(
      params.entityData, 
      params.ownerName, 
      params.salonName, 
      reference
    )

    // 2. Capture the snapshot (permanently stable visual state)
    // If an artworkUrl override is provided (e.g. from the MembershipPlan), use it
    const templateConfig = params.artworkUrlOverride
      ? { ...config.template, artworkUrl: params.artworkUrlOverride }
      : config.template

    const snapshot: AssetSnapshot = {
      template: templateConfig,
      placeholders
    }

    // 3. Persist
    const issuedAsset = await assetRepository.createIssuedAsset({
      workspaceId: params.workspaceId,
      assetType: params.type,
      reference,
      ownerId: params.ownerId,
      entityId: params.entityId,
      entityType: params.type, // simplifying for now
      placeholders,
      snapshot,
      expiresAt: params.expiresAt
    })

    // 4. Emit event for async delivery
    await publishEvent({
      type: EventTypes.ASSET_ISSUED,
      workspaceId: params.workspaceId,
      entityType: params.type,
      entityId: issuedAsset.id,
      payload: {
        assetId: issuedAsset.id,
        ownerId: params.ownerId,
        reference
      }
    })

    return issuedAsset
  },

  /**
   * Re-resolves placeholders (e.g. if balance changes) but keeps the original template snapshot
   * to ensure the artwork doesn't change on the customer.
   */
  async regenerateAsset(assetId: string, entityData: any, ownerName: string, salonName: string) {
    const asset = await assetRepository.getIssuedAsset(assetId)
    if (!asset) throw new Error("Asset not found")

    const config = engineConfig[asset.assetType as SellableAssetType]
    if (!config) throw new Error(`Unsupported asset type: ${asset.assetType}`)

    // Re-resolve placeholders
    const newPlaceholders = config.resolver.resolve(
      entityData, 
      ownerName, 
      salonName, 
      asset.reference
    )

    // Update snapshot with new placeholders, but preserve the original template config
    const oldSnapshot = asset.snapshot as AssetSnapshot
    const newSnapshot: AssetSnapshot = {
      template: oldSnapshot.template,
      placeholders: newPlaceholders
    }

    const updated = await assetRepository.updateAssetPlaceholdersAndSnapshot(assetId, newPlaceholders, newSnapshot)

    await publishEvent({
      type: EventTypes.ASSET_REGENERATED,
      workspaceId: updated.workspaceId,
      entityType: updated.assetType,
      entityId: assetId,
      payload: {
        assetId,
        ownerId: updated.ownerId
      }
    })

    return updated
  }
}
