import { AssetPlaceholders, PlaceholderResolver } from "../../types/asset.types"

export const membershipResolver: PlaceholderResolver = {
  type: "membership",
  resolve(entityData: any, ownerName: string, salonName: string, reference: string): AssetPlaceholders {
    // entityData is expected to be a membership record (CustomerEntitlement or similar)
    // We map it to the zones expected by the membership template
    
    // We format the validity date gracefully
    let validityStr = "No Expiry"
    if (entityData?.expiresAt) {
      const date = new Date(entityData.expiresAt)
      validityStr = `Valid thru ${date.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`
    } else if (entityData?.endDate) {
      const date = new Date(entityData.endDate)
      validityStr = `Valid thru ${date.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`
    }

    return {
      TITLE: "PREMIUM MEMBERSHIP",
      SUBTITLE: entityData?.planName || entityData?.blueprint?.name || "Member",
      OWNER_NAME: ownerName,
      VALIDITY: validityStr,
      REFERENCE: reference,
    }
  }
}
