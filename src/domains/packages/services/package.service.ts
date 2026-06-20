import { db } from "@/lib/db"
import { eventBus, EventTypes } from "@/lib/events"
import type { CreatePackageDefinitionInput, IssuePackageInput } from "../validators/package.validators"

export const packageService = {
  async listDefinitions(workspaceId: string) {
    return db.packageDefinition.findMany({
      where: { workspaceId, deletedAt: null },
      include: { packageServices: { include: { service: true } } },
      orderBy: { sortOrder: "asc" },
    })
  },

  async createDefinition(workspaceId: string, input: CreatePackageDefinitionInput) {
    return db.packageDefinition.create({
      data: {
        workspaceId,
        name: input.name,
        description: input.description,
        price: input.price,
        validityDays: input.validityDays,
        isActive: input.isActive,
        packageServices: {
          create: input.services.map((s) => ({
            workspaceId,
            serviceId: s.serviceId,
            sessionCount: s.sessionCount,
          })),
        },
      },
      include: { packageServices: true },
    })
  },

  async toggleDefinitionStatus(workspaceId: string, id: string, isActive: boolean) {
    return db.packageDefinition.update({
      where: { id, workspaceId },
      data: { isActive },
    })
  },

  async issuePackageToCustomer(workspaceId: string, input: IssuePackageInput, performedBy?: string) {
    const def = await db.packageDefinition.findUniqueOrThrow({
      where: { id: input.packageId, workspaceId },
    })

    const expiryDate = new Date(input.startDate)
    expiryDate.setDate(expiryDate.getDate() + def.validityDays)

    const customerPackage = await db.customerPackage.create({
      data: {
        workspaceId,
        customerId: input.customerId,
        packageId: input.packageId,
        status: "active",
        startDate: input.startDate,
        expiryDate: expiryDate,
        paidAmount: input.paidAmount,
      },
      include: {
        package: { include: { packageServices: true } },
      },
    })

    await eventBus.emit(EventTypes.PACKAGE_PURCHASED, {
      type: EventTypes.PACKAGE_PURCHASED,
      workspaceId,
      entityType: "customer_package",
      entityId: customerPackage.id,
      timestamp: new Date(),
      performedBy,
      payload: { customerId: input.customerId, packageId: input.packageId, paidAmount: input.paidAmount },
    })

    return customerPackage
  },

  async getActivePackages(workspaceId: string, customerId: string) {
    const today = new Date()
    return db.customerPackage.findMany({
      where: {
        workspaceId,
        customerId,
        status: "active",
        startDate: { lte: today },
        expiryDate: { gte: today },
      },
      include: {
        package: { include: { packageServices: { include: { service: true } } } },
        redemptions: true,
      },
    })
  },

  async redeemSession(workspaceId: string, customerPackageId: string, serviceId: string, appointmentId?: string) {
    return db.packageRedemption.create({
      data: {
        workspaceId,
        customerPackageId,
        serviceId,
        appointmentId,
      },
    })
  },
}
