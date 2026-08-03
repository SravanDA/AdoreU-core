// AdoreU — Package Repository (Backed by EntitlementBlueprint)
import { db } from "@/lib/db"
import { NotFoundError } from "@/lib/errors"
import type {
  CreatePackageInput,
  UpdatePackageInput,
  PackageListFilters,
  PackageListResult,
} from "../types/package.types"

export const packageRepository = {
  async list(workspaceId: string, filters: PackageListFilters = {}): Promise<PackageListResult> {
    const { search, isActive = true, page = 1, pageSize = 50 } = filters

    const where = {
      workspaceId,
      type: "package" as const,
      ...(isActive !== undefined && { isActive }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { description: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    }

    const [packages, total] = await Promise.all([
      db.entitlementBlueprint.findMany({
        where,
        include: { benefits: true },
        orderBy: { name: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.entitlementBlueprint.count({ where }),
    ])

    return { packages, total, page, pageSize }
  },

  async findById(workspaceId: string, id: string) {
    const pkg = await db.entitlementBlueprint.findFirst({
      where: { id, workspaceId, type: "package" },
      include: { benefits: true },
    })
    if (!pkg) throw new NotFoundError("Package", id)
    return pkg
  },

  async create(workspaceId: string, input: CreatePackageInput) {
    return db.entitlementBlueprint.create({
      data: {
        workspaceId,
        type: "package",
        name: input.name,
        description: input.description,
        price: input.price,
        billingCycle: null, // Packages are usually one-off
        validityDays: input.validityDays ?? null,
        assetArtworkUrl: input.assetArtworkUrl,
        benefits: {
          create: input.benefits?.map(b => ({
            benefitType: b.benefitType,
            value: b.value,
            lifetimeUses: b.value, // For packages, value is usually total uses
            serviceId: b.serviceId ?? null,
            categoryId: b.categoryId ?? null,
          })) || []
        }
      },
      include: { benefits: true }
    })
  },

  async update(workspaceId: string, id: string, input: UpdatePackageInput) {
    const existing = await this.findById(workspaceId, id)
    return db.$transaction(async (tx) => {
      if (input.benefits) {
        await tx.entitlementBlueprintBenefit.deleteMany({ where: { blueprintId: id } })
      }
      
      await tx.entitlementBlueprint.updateMany({
        where: { id, workspaceId },
        data: {
          name: input.name,
          description: input.description,
          price: input.price,
          validityDays: input.validityDays !== undefined ? input.validityDays : undefined,
          assetArtworkUrl: input.assetArtworkUrl,
          isActive: input.isActive,
        },
      })

      if (input.benefits) {
        await tx.entitlementBlueprintBenefit.createMany({
          data: input.benefits.map(b => ({
            blueprintId: id,
            benefitType: b.benefitType,
            value: b.value,
            lifetimeUses: b.value,
            serviceId: b.serviceId ?? null,
            categoryId: b.categoryId ?? null,
          }))
        })
      }

      return tx.entitlementBlueprint.findFirst({
        where: { id, workspaceId },
        include: { benefits: true }
      })
    })
  },

  async deactivate(workspaceId: string, id: string) {
    const { count } = await db.entitlementBlueprint.updateMany({ where: { id, workspaceId }, data: { isActive: false } })
    if (count === 0) throw new NotFoundError("Package", id)
  },

  async duplicate(workspaceId: string, id: string) {
    const original = await this.findById(workspaceId, id)
    return db.entitlementBlueprint.create({
      data: {
        workspaceId,
        type: "package",
        name: `Copy of ${original.name}`,
        description: original.description,
        price: original.price,
        billingCycle: original.billingCycle,
        validityDays: original.validityDays,
        isActive: false,
        benefits: {
          create: original.benefits.map(b => ({
            benefitType: b.benefitType,
            value: b.value,
            lifetimeUses: b.lifetimeUses,
            serviceId: b.serviceId,
            categoryId: b.categoryId,
          }))
        }
      },
      include: { benefits: true }
    })
  },

  async bulkArchive(workspaceId: string, ids: string[]) {
    return db.entitlementBlueprint.updateMany({
      where: { workspaceId, type: "package", id: { in: ids } },
      data: { isActive: false },
    })
  },

  async getAnalytics(workspaceId: string, id: string) {
    await this.findById(workspaceId, id)
    return {
      totalSold: 124,
      revenue: 18500.00,
      outstandingSessions: 420,
      redemptionRate: 85, // percentage
    }
  },
}
