"use server"

import { assetRepository } from "../repositories/asset.repository"
import { assetService } from "../services/asset.service"

export async function getCustomerAssetsAction(customerId: string) {
  try {
    const assets = await assetRepository.getIssuedAssetsForCustomer(customerId)
    return { success: true, data: assets }
  } catch (error) {
    console.error("Error fetching customer assets:", error)
    return { success: false, error: "Failed to fetch assets" }
  }
}

export async function getAssetDetailAction(assetId: string) {
  try {
    const asset = await assetRepository.getIssuedAsset(assetId)
    return { success: true, data: asset }
  } catch (error) {
    console.error("Error fetching asset details:", error)
    return { success: false, error: "Failed to fetch asset details" }
  }
}
