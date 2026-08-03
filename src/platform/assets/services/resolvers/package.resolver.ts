import { AssetPlaceholders, PlaceholderResolver } from "../../types/asset.types"

export const packageResolver: PlaceholderResolver = {
  type: "package",
  resolve(entityData: any, ownerName: string, salonName: string, reference: string): AssetPlaceholders {
    let validityStr = "No Expiry"
    if (entityData?.expiresAt) {
      const date = new Date(entityData.expiresAt)
      validityStr = `Valid thru ${date.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`
    }

    // Sessions calculation
    const totalSessions = entityData?.totalSessions || entityData?.blueprint?.totalSessions || 0
    const remainingSessions = entityData?.remainingSessions ?? totalSessions
    const sessionsStr = totalSessions > 0 ? `${remainingSessions} / ${totalSessions} Remaining` : ""

    return {
      TITLE: "PREMIUM PACKAGE",
      SUBTITLE: entityData?.name || entityData?.blueprint?.name || "Package",
      SESSIONS: sessionsStr,
      OWNER_NAME: ownerName,
      VALIDITY: validityStr,
      REFERENCE: reference,
    }
  }
}
