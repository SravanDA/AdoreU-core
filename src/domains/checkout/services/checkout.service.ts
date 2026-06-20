// AdoreU — Checkout Service

import { checkoutRepository, type CreateInvoiceInput, type RecordPaymentInput } from "../repositories/checkout.repository"
import { eventBus, EventTypes } from "@/lib/events"
import { db } from "@/lib/db"
import { inventoryService } from "@/domains/inventory/services/inventory.service"
import { commissionEngine } from "./commission.engine"


export const checkoutService = {
  async calculateCheckoutIntelligence(
    workspaceId: string, 
    customerId: string | null, 
    cart: { id: string, name: string, type: string, price: number, quantity: number }[],
    manualDiscountType: "none" | "fixed" | "percentage" = "none",
    manualDiscountValue: number = 0
  ) {
    const initialState = {
      workspaceId,
      customerId,
      cart: JSON.parse(JSON.stringify(cart)),
      manualDiscountType,
      manualDiscountValue
    }

    const { runCheckoutPipeline } = await import("./checkout.pipeline")
    const { 
      ContextInitializationEngine, 
      PackageEngine, 
      MembershipEngine, 
      DiscountEngine, 
      TaxEngine,
      InventoryEngine
    } = await import("./checkout.engines")

    const state = await runCheckoutPipeline(initialState, [
      ContextInitializationEngine,
      PackageEngine,
      MembershipEngine,
      DiscountEngine,
      TaxEngine,
      InventoryEngine
    ])

    return {
      taxRate: state.cart.length > 0 ? state.cart[0].taxRate || 0 : 0, // Legacy fallback
      subtotal: state.subtotal,
      packageSavings: state.packageSavings,
      packageRedemptions: state.packageRedemptions,
      membershipUsages: state.membershipUsages,
      membershipSavings: state.membershipSavings,
      membershipDescription: state.membershipDescription,
      manualDiscountAmount: state.manualDiscountAmount,
      taxableAmount: state.taxableAmount,
      taxAmount: state.totalTaxAmount,
      grandTotal: state.grandTotal,
      itemTaxes: state.cart.map(c => ({ id: c.id, taxRate: c.taxRate, taxAmount: c.taxAmount })),
      inventoryConsumption: state.inventoryConsumption
    }
  },

  async createInvoiceFromAppointment(
    workspaceId: string,
    appointmentId: string | undefined,
    input: Omit<CreateInvoiceInput, "appointmentId">,
    performedBy?: string
  ) {
    const invoice = await db.$transaction(async (tx) => {
      const createdInvoice = await checkoutRepository.createInvoice(workspaceId, {
        ...input,
        appointmentId,
      }, performedBy, tx)

      if (input.packageRedemptions && input.packageRedemptions.length > 0) {
        await tx.packageRedemption.createMany({
          data: input.packageRedemptions.map(r => ({
            workspaceId,
            customerPackageId: r.customerPackageId,
            appointmentId: appointmentId ?? null,
            serviceId: r.serviceId,
          }))
        })
      }

      if (input.membershipUsages && input.membershipUsages.length > 0) {
        // Group usages by benefitId to count how many times it was used in this invoice
        const usageCounts = input.membershipUsages.reduce((acc: any, usage: any) => {
          const key = `${usage.customerMembershipId}_${usage.benefitId}`
          if (!acc[key]) acc[key] = { ...usage, count: 0 }
          acc[key].count += 1
          return acc
        }, {})

        const today = new Date()

        for (const key in usageCounts) {
          const u = usageCounts[key]
          
          const mem = await tx.customerMembership.findUnique({
            where: { id: u.customerMembershipId },
            include: { plan: true }
          })

          if (!mem) continue

          // Calculate exact cycle based on membership dates
          const cycleEnd = mem.endDate
          const cycleStart = new Date(cycleEnd)
          cycleStart.setDate(cycleStart.getDate() - mem.plan.validityDays)
          
          const existing = await tx.membershipUsage.findFirst({
            where: { customerMembershipId: u.customerMembershipId, benefitId: u.benefitId, cycleStartDate: cycleStart }
          })

          if (existing) {
            await tx.membershipUsage.update({
              where: { id: existing.id },
              data: { timesUsed: existing.timesUsed + u.count, lastUsedAt: today }
            })
          } else {
            await tx.membershipUsage.create({
              data: {
                workspaceId,
                customerMembershipId: u.customerMembershipId,
                benefitId: u.benefitId,
                cycleStartDate: cycleStart,
                cycleEndDate: cycleEnd,
                timesUsed: u.count,
                lastUsedAt: today
              }
            })
          }
        }
      }

      // 4. Calculate Staff Commissions
      await commissionEngine.calculateAndPersistCommissions(tx, workspaceId, createdInvoice, createdInvoice.items)

      return createdInvoice;
    });

    await eventBus.emit(EventTypes.INVOICE_CREATED, {
      type: EventTypes.INVOICE_CREATED,
      workspaceId,
      entityType: "invoice",
      entityId: invoice.id,
      timestamp: new Date(),
      performedBy,
      payload: { invoiceNumber: invoice.invoiceNumber, totalAmount: Number(invoice.totalAmount) },
    })

    // Emit PACKAGE_REDEEMED for each package redemption in this invoice
    if (input.packageRedemptions && input.packageRedemptions.length > 0) {
      for (const redemption of input.packageRedemptions) {
        await eventBus.emit(EventTypes.PACKAGE_REDEEMED, {
          type: EventTypes.PACKAGE_REDEEMED,
          workspaceId,
          entityType: "customer_package",
          entityId: redemption.customerPackageId,
          timestamp: new Date(),
          performedBy,
          payload: { invoiceId: invoice.id, serviceId: redemption.serviceId, customerId: invoice.customerId },
        })
      }
    }

    // Emit MEMBERSHIP_BENEFIT_APPLIED for each membership usage in this invoice
    if (input.membershipUsages && input.membershipUsages.length > 0) {
      // Deduplicate by membership to avoid duplicate events
      const emittedMemberships = new Set<string>()
      for (const usage of input.membershipUsages) {
        if (!emittedMemberships.has(usage.customerMembershipId)) {
          emittedMemberships.add(usage.customerMembershipId)
          await eventBus.emit(EventTypes.MEMBERSHIP_BENEFIT_APPLIED, {
            type: EventTypes.MEMBERSHIP_BENEFIT_APPLIED,
            workspaceId,
            entityType: "customer_membership",
            entityId: usage.customerMembershipId,
            timestamp: new Date(),
            performedBy,
            payload: { invoiceId: invoice.id, benefitId: usage.benefitId, customerId: invoice.customerId },
          })
        }
      }
    }

    return invoice
  },

  async getInvoice(workspaceId: string, id: string) {
    return checkoutRepository.findInvoiceById(workspaceId, id)
  },

  async getInvoiceByAppointment(workspaceId: string, appointmentId: string) {
    return checkoutRepository.findInvoiceByAppointment(workspaceId, appointmentId)
  },

  async finalizeInvoice(workspaceId: string, id: string, performedBy?: string) {
    const invoice = await checkoutRepository.finalizeInvoice(workspaceId, id, performedBy)

    // Deduct retail inventory for product items
    for (const item of invoice.items) {
      if (item.itemType === "product") {
        await inventoryService.recordRetailSale(
          workspaceId, 
          id, 
          item.itemId, 
          Number(item.quantity), 
          performedBy
        )
      }
    }

    // Deduct consumable inventory for service items
    await inventoryService.consumeForInvoice(workspaceId, id, performedBy)

    await eventBus.emit(EventTypes.INVOICE_FINALIZED, {
      type: EventTypes.INVOICE_FINALIZED,
      workspaceId,
      entityType: "invoice",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: {},
    })

    return invoice
  },

  async recordPayment(workspaceId: string, input: RecordPaymentInput, performedBy?: string) {
    const payment = await checkoutRepository.recordPayment(workspaceId, input)

    await eventBus.emit(EventTypes.PAYMENT_RECEIVED, {
      type: EventTypes.PAYMENT_RECEIVED,
      workspaceId,
      entityType: "payment",
      entityId: payment.id,
      timestamp: new Date(),
      performedBy,
      payload: { invoiceId: input.invoiceId, amount: input.amount, method: input.method },
    })

    return payment
  },
}
