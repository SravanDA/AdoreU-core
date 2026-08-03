import { db } from "@/lib/db"
import { AssetStatus, SellableAssetType, AssetPlaceholders, AssetSnapshot } from "../types/asset.types"

// Temporary type since Prisma client is not yet generated
type IssuedAssetData = {
  id: string
  workspaceId: string
  templateId?: string | null
  assetType: string
  reference: string
  ownerId: string
  entityId: string
  entityType: string
  status: string
  placeholders: any
  snapshot: any
  templateVersion: number
  expiresAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

export const assetRepository = {
  async createIssuedAsset(data: {
    workspaceId: string
    templateId?: string
    assetType: SellableAssetType
    reference: string
    ownerId: string
    entityId: string
    entityType: string
    placeholders: AssetPlaceholders
    snapshot: AssetSnapshot
    expiresAt?: Date | null
  }): Promise<IssuedAssetData> {
    return db.issuedAsset.create({
      data: {
        workspaceId: data.workspaceId,
        templateId: data.templateId,
        assetType: data.assetType,
        reference: data.reference,
        ownerId: data.ownerId,
        entityId: data.entityId,
        entityType: data.entityType,
        placeholders: data.placeholders,
        snapshot: data.snapshot,
        expiresAt: data.expiresAt,
        status: "active" as AssetStatus,
        templateVersion: 1
      },
    })
  },

  async getIssuedAsset(id: string): Promise<IssuedAssetData | null> {
    return db.issuedAsset.findUnique({
      where: { id },
    })
  },

  async getIssuedAssetByReference(reference: string): Promise<IssuedAssetData | null> {
    return db.issuedAsset.findUnique({
      where: { reference },
    })
  },

  async getIssuedAssetsForCustomer(ownerId: string, filters?: { type?: string, status?: string }): Promise<IssuedAssetData[]> {
    const whereClause: any = { ownerId }
    if (filters?.type && filters.type !== 'all') whereClause.assetType = filters.type
    if (filters?.status && filters.status !== 'all') whereClause.status = filters.status

    return db.issuedAsset.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
    })
  },

  async updateAssetStatus(id: string, status: AssetStatus): Promise<IssuedAssetData> {
    return db.issuedAsset.update({
      where: { id },
      data: { status },
    })
  },

  async updateAssetPlaceholdersAndSnapshot(
    id: string, 
    placeholders: AssetPlaceholders, 
    snapshot: AssetSnapshot
  ): Promise<IssuedAssetData> {
    return db.issuedAsset.update({
      where: { id },
      data: { placeholders, snapshot },
    })
  }
}
