// AdoreU — Membership Repository (Backed by EntitlementBlueprint)
import { db } from "@/lib/db"
import { NotFoundError } from "@/lib/errors"
import type {
  CreateMembershipInput,
  UpdateMembershipInput,
  MembershipListFilters,
  MembershipListResult,
} from "../types/membership.types"

export const membershipRepository = {
  async list(workspaceId: string, filters: MembershipListFilters = {}): Promise<MembershipListResult> {
    const { search, isActive = true, page = 1, pageSize = 50 } = filters

    const where = {
      workspaceId,
      type: "membership" as const,
      ...(isActive !== undefined && { isActive }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { description: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    }

    const [memberships, total] = await Promise.all([
      db.entitlementBlueprint.findMany({
        where,
        include: { benefits: true },
        orderBy: { name: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.entitlementBlueprint.count({ where }),
    ])

    return { memberships, total, page, pageSize }
  },

  async findById(workspaceId: string, id: string) {
    const membership = await db.entitlementBlueprint.findFirst({
      where: { id, workspaceId, type: "membership" },
      include: { benefits: true },
    })
    if (!membership) throw new NotFoundError("Membership", id)
    return membership
  },

  async create(workspaceId: string, input: CreateMembershipInput) {
    return db.entitlementBlueprint.create({
      data: {
        workspaceId,
        type: "membership",
        name: input.name,
        description: input.description,
        price: input.price,
        billingCycle: input.billingCycle,
        validityDays: input.validityDays ?? null,
        benefits: {
          create: input.benefits?.map(b => ({
            benefitType: b.benefitType,
            value: b.value,
            maxUsesPerCycle: b.maxUsesPerCycle ?? null,
            serviceId: b.serviceId ?? null,
            categoryId: b.categoryId ?? null,
          })) || []
        }
      },
      include: { benefits: true }
    })
  },

  async update(workspaceId: string, id: string, input: UpdateMembershipInput) {
    await this.findById(workspaceId, id)
    return db.$transaction(async (tx) => {
      // If benefits provided, wipe and recreate
      if (input.benefits) {
        await tx.entitlementBlueprintBenefit.deleteMany({ where: { blueprintId: id } })
      }
      
      return tx.entitlementBlueprint.update({
        where: { id },
        data: {
          name: input.name,
          description: input.description,
          price: input.price,
          billingCycle: input.billingCycle,
          validityDays: input.validityDays !== undefined ? input.validityDays : undefined,
          isActive: input.isActive,
          ...(input.benefits && {
            benefits: {
              create: input.benefits.map(b => ({
                benefitType: b.benefitType,
                value: b.value,
                maxUsesPerCycle: b.maxUsesPerCycle ?? null,
                serviceId: b.serviceId ?? null,
                categoryId: b.categoryId ?? null,
              }))
            }
          })
        },
        include: { benefits: true }
      })
    })
  },

  async deactivate(workspaceId: string, id: string) {
    await this.findById(workspaceId, id)
    return db.entitlementBlueprint.update({ where: { id }, data: { isActive: false } })
  },

  async duplicate(workspaceId: string, id: string) {
    const original = await this.findById(workspaceId, id)
    return db.entitlementBlueprint.create({
      data: {
        workspaceId,
        type: "membership",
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
            maxUsesPerCycle: b.maxUsesPerCycle,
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
      where: { workspaceId, type: "membership", id: { in: ids } },
      data: { isActive: false },
    })
  },

  async getAnalytics(workspaceId: string, id: string) {
    await this.findById(workspaceId, id)
    return {
      activeMembers: 42,
      mrr: 2100.00,
      churnRate: 2.5,
      lifetimeValue: 1200.00,
    }
  },
}
