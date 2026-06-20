import { db } from "@/lib/db"
import { eventBus, EventTypes } from "@/lib/events"
import type { CreateMembershipPlanInput, IssueMembershipInput } from "../validators/membership.validators"

export const membershipService = {
  async listPlans(workspaceId: string) {
    return db.membershipPlan.findMany({
      where: { workspaceId, deletedAt: null },
      include: { benefits: true },
      orderBy: { sortOrder: "asc" },
    })
  },

  async createPlan(workspaceId: string, input: CreateMembershipPlanInput) {
    return db.membershipPlan.create({
      data: {
        workspaceId,
        name: input.name,
        description: input.description,
        billingCycle: input.billingCycle,
        price: input.price,
        validityDays: input.validityDays,
        isActive: input.isActive,
        benefits: {
          create: input.benefits?.map((b) => ({
            workspaceId, // Required by schema
            benefitType: b.benefitType,
            value: b.value,
            description: b.description,
            categoryId: b.categoryId,
            serviceId: b.serviceId,
            maxUsesPerCycle: b.maxUsesPerCycle,
          })) || [],
        },
      },
      include: { benefits: true },
    })
  },

  async togglePlanStatus(workspaceId: string, id: string, isActive: boolean) {
    return db.membershipPlan.update({
      where: { id, workspaceId },
      data: { isActive },
    })
  },

  async issueMembershipToCustomer(workspaceId: string, input: IssueMembershipInput, performedBy?: string) {
    const plan = await db.membershipPlan.findUniqueOrThrow({
      where: { id: input.planId, workspaceId },
    })

    const endDate = new Date(input.startDate)
    endDate.setDate(endDate.getDate() + plan.validityDays)

    const membership = await db.customerMembership.create({
      data: {
        workspaceId,
        customerId: input.customerId,
        planId: input.planId,
        status: "active",
        startDate: input.startDate,
        endDate: endDate,
        paidAmount: input.paidAmount,
      },
      include: {
        plan: {
          include: { benefits: true },
        },
      },
    })

    await eventBus.emit(EventTypes.MEMBERSHIP_PURCHASED, {
      type: EventTypes.MEMBERSHIP_PURCHASED,
      workspaceId,
      entityType: "customer_membership",
      entityId: membership.id,
      timestamp: new Date(),
      performedBy,
      payload: { customerId: input.customerId, planId: input.planId, paidAmount: input.paidAmount },
    })

    return membership
  },

  async getActiveMemberships(workspaceId: string, customerId: string) {
    const today = new Date()
    return db.customerMembership.findMany({
      where: {
        workspaceId,
        customerId,
        status: "active",
        startDate: { lte: today },
        endDate: { gte: today },
      },
      include: {
        plan: {
          include: { benefits: true },
        },
      },
    })
  },
}
