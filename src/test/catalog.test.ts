import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { db } from "@/lib/db"
import { checkoutRepository } from "@/domains/revenue/repositories/checkout.repository"
import { checkoutService } from "@/domains/revenue/services/checkout.service"

describe("Catalog Entitlements & Redemptions", () => {
  let workspaceId: string
  let customerId: string
  let packageBlueprintId: string
  let serviceId: string
  
  beforeAll(async () => {
    // 1. Setup Workspace & Customer
    const workspace = await db.workspace.create({
      data: {
        name: "Test Catalog Salon",
        slug: `test-catalog-${Date.now()}`,
        type: "salon",
        status: "active",
      }
    })
    workspaceId = workspace.id

    const customer = await db.customer.create({
      data: {
        workspaceId,
        fullName: "Test Customer",
        phone: "+919876543210",
        status: "active",
      }
    })
    customerId = customer.id

    // 2. Setup a ServiceCategory
    const category = await db.serviceCategory.create({
      data: {
        workspaceId,
        name: "Test Category",
      }
    })

    // 3. Setup a Service
    const service = await db.service.create({
      data: {
        workspaceId,
        name: "Haircut",
        categoryId: category.id,
        price: 50,
        durationMinutes: 30,
        isActive: true,
      }
    })
    serviceId = service.id

    // 3. Setup a Package Blueprint (3 Sessions)
    const pkg = await db.entitlementBlueprint.create({
      data: {
        workspaceId,
        type: "package",
        name: "3x Haircut Package",
        description: "Get 3 haircuts for the price of 2",
        price: 100,
        isActive: true,
        benefits: {
          create: [{
            benefitType: "service_allowance",
            serviceId: service.id,
            maxUsesPerCycle: 3,
            value: 100,
          }]
        }
      }
    })
    packageBlueprintId = pkg.id
  })

  afterAll(async () => {
    if (workspaceId) {
      await db.entitlementLedgerEntry.deleteMany({ where: { entitlement: { workspaceId } } })
      await db.customerEntitlement.deleteMany({ where: { workspaceId } })
      await db.entitlementBlueprintBenefit.deleteMany({ where: { blueprint: { workspaceId } } })
      await db.entitlementBlueprint.deleteMany({ where: { workspaceId } })
      await db.invoiceItem.deleteMany({ where: { workspaceId } })
      await db.payment.deleteMany({ where: { workspaceId } })
      await db.invoice.deleteMany({ where: { workspaceId } })
      await db.service.deleteMany({ where: { workspaceId } })
      await db.serviceCategory.deleteMany({ where: { workspaceId } })
      await db.customer.deleteMany({ where: { workspaceId } })
      await db.workspace.delete({ where: { id: workspaceId } })
    }
  })

  it("should generate a CustomerEntitlement when a Package is purchased", async () => {
    // 1. Draft the invoice for purchasing a package
    const draftInvoice = await checkoutRepository.createInvoice(workspaceId, {
      customerId,
      items: [{
        itemType: "package",
        itemId: packageBlueprintId,
        itemName: "3x Haircut Package",
        quantity: 1,
        unitPrice: 100,
      }],
      discountType: "none",
    })

    // 2. Finalize the invoice (which should issue the entitlement)
    await checkoutService.finalizeInvoice(workspaceId, draftInvoice.id)

    // 3. Verify Entitlement generation
    const entitlements = await db.customerEntitlement.findMany({
      where: { ownerId: customerId, blueprintId: packageBlueprintId }
    })
    
    expect(entitlements.length).toBe(1)
    expect(entitlements[0].status).toBe("active")
  })

  it("should securely deduct redemptions until exhaustion", { timeout: 30000 }, async () => {
    // Get the entitlement
    const entitlement = await db.customerEntitlement.findFirst({
      where: { ownerId: customerId, blueprintId: packageBlueprintId }
    })
    expect(entitlement).toBeDefined()
    
    const entId = entitlement!.id

    // We will redeem 3 times, which should succeed.
    for (let i = 0; i < 3; i++) {
      const redemptionInvoice = await checkoutRepository.createInvoice(workspaceId, {
        customerId,
        items: [{
          itemType: "service",
          itemId: serviceId,
          itemName: "Haircut",
          quantity: 1,
          unitPrice: 50,
        }],
        discountType: "fixed",
        discountValue: 50, // Covered by package
        packageRedemptions: [{
          customerPackageId: entId,
          serviceId: serviceId
        }]
      })

      // The creation of the invoice pushes the PACKAGE_REDEEMED event. 
      // In tests, the outbox might not be processed asynchronously automatically,
      // so we manually invoke the entitlementService to simulate the background worker.
      const { entitlementService } = await import("@/domains/revenue/entitlements/services/entitlement.service")
      await entitlementService.redeemPackageSession(workspaceId, entId, serviceId, redemptionInvoice.id)

      const ledgers = await db.entitlementLedgerEntry.findMany({
        where: { entitlementId: entId }
      })
      expect(ledgers.length).toBe(i + 1)
    }

    // After 3 redemptions, the package should be expired
    const exhaustedEntitlement = await db.customerEntitlement.findUnique({
      where: { id: entId }
    })
    expect(exhaustedEntitlement?.status).toBe("expired")

    // The 4th redemption should throw an error
    const { entitlementService } = await import("@/domains/revenue/entitlements/services/entitlement.service")
    await expect(
      entitlementService.redeemPackageSession(workspaceId, entId, serviceId, "fake-inv")
    ).rejects.toThrow("Package is not active")
  })
})
