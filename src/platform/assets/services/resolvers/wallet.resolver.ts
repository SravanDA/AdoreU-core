import { AssetPlaceholders, PlaceholderResolver } from "../../types/asset.types"

export const walletResolver: PlaceholderResolver = {
  type: "prepaid_wallet",
  resolve(entityData: any, ownerName: string, salonName: string, reference: string): AssetPlaceholders {
    // Format currency (assuming INR for now as per open question, or extracting from entityData if available)
    const currency = entityData?.currency || "₹"
    const balance = entityData?.balance || 0
    
    // Format with commas, e.g. 8,250
    const formattedBalance = new Intl.NumberFormat('en-IN').format(balance)

    return {
      TITLE: "PREPAID WALLET",
      BALANCE: `${currency}${formattedBalance}`,
      OWNER_NAME: ownerName,
      REFERENCE: reference,
    }
  }
}
