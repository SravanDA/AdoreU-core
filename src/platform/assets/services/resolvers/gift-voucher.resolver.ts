import { AssetPlaceholders, PlaceholderResolver } from "../../types/asset.types"

export const giftVoucherResolver: PlaceholderResolver = {
  type: "gift_voucher",
  resolve(entityData: any, ownerName: string, salonName: string, reference: string): AssetPlaceholders {
    let validityStr = "No Expiry"
    if (entityData?.expiresAt) {
      const date = new Date(entityData.expiresAt)
      validityStr = `Valid thru ${date.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`
    }

    const currency = entityData?.currency || "₹"
    const value = entityData?.value || entityData?.balance || 0
    const formattedValue = new Intl.NumberFormat('en-IN').format(value)

    return {
      TITLE: "GIFT VOUCHER",
      VALUE: `${currency}${formattedValue}`,
      OWNER_NAME: ownerName,
      VALIDITY: validityStr,
      REFERENCE: reference,
    }
  }
}
