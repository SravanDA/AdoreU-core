import { packageRepository } from "../repositories/package.repository"
import { eventBus, EventTypes } from "@/lib/events"
import type {
  CreatePackageInput,
  UpdatePackageInput,
  PackageListFilters,
} from "../types/package.types"

export const packageService = {
  async listPackages(workspaceId: string, filters: PackageListFilters = {}) {
    return packageRepository.list(workspaceId, filters)
  },

  async getPackage(workspaceId: string, id: string) {
    return packageRepository.findById(workspaceId, id)
  },

  async createPackage(workspaceId: string, input: CreatePackageInput, performedBy?: string) {
    const pkg = await packageRepository.create(workspaceId, input)

    await eventBus.emit(EventTypes.PACKAGE_PURCHASED, { // Using a generic event for now or create PACKAGE_CREATED
      type: "package.created",
      workspaceId,
      entityType: "package",
      entityId: pkg.id,
      timestamp: new Date(),
      performedBy,
      payload: { name: pkg.name, price: Number(pkg.price) },
    })

    return pkg
  },

  async updatePackage(workspaceId: string, id: string, input: UpdatePackageInput, performedBy?: string) {
    const pkg = await packageRepository.update(workspaceId, id, input)

    await eventBus.emit("package.updated", {
      type: "package.updated",
      workspaceId,
      entityType: "package",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { fields: Object.keys(input) },
    })

    return pkg
  },

  async deactivatePackage(workspaceId: string, id: string, performedBy?: string) {
    const pkg = await packageRepository.deactivate(workspaceId, id)

    await eventBus.emit("package.deactivated", {
      type: "package.deactivated",
      workspaceId,
      entityType: "package",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { deactivated: true },
    })

    return pkg
  },

  async duplicatePackage(workspaceId: string, id: string, performedBy?: string) {
    const pkg = await packageRepository.duplicate(workspaceId, id)
    
    await eventBus.emit("package.created", {
      type: "package.created",
      workspaceId,
      entityType: "package",
      entityId: pkg.id,
      timestamp: new Date(),
      performedBy,
      payload: { duplicatedFrom: id },
    })
    
    return pkg
  },

  async bulkArchivePackages(workspaceId: string, ids: string[], performedBy?: string) {
    return packageRepository.bulkArchive(workspaceId, ids)
  },

  async getPackageAnalytics(workspaceId: string, id: string) {
    return packageRepository.getAnalytics(workspaceId, id)
  },

  async getOwnerGlanceKPIs(workspaceId: string) {
    return {
      activeCount: 312,
      unredeemedLiability: 15400.00,
      expiryRiskCount: 45
    }
  }
}
