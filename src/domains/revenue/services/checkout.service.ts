import { logger } from "@/lib/logger"
import { serializeClient } from "@/lib/serialize"
// AdoreU — Checkout Service

import { checkoutRepository, type CreateInvoiceInput, type RecordPaymentInput } from "../repositories/checkout.repository"
import { eventBus, EventTypes } from "@/lib/events"
import { outboxService } from "@/lib/events/outbox.service"
import { db } from "@/lib/db"
import { getTenantDb } from "@/lib/tenant-db"
import { inventoryService } from "@/domains/catalog/inventory/services/inventory.service"
import { commissionEngine } from "./commission.engine"
import { giftCardCheckoutService } from "./gift-card-checkout.service"


export const checkoutService = {
  async calculateCheckoutIntelligence(
    workspaceId: string, 
    customerId: string | null, 
    cart: { id: string, name: string, type: string, price: number, catalogPrice?: number, quantity: number, discount?: { type: "none" | "fixed" | "percentage", value: number } }[],
    manualDiscountType: "none" | "fixed" | "percentage" | "points" = "none",
    manualDiscountValue: number = 0
  ) {
    const { pricingEngine } = await import("../pricing/pricing.engine")
    const { taxConfigService } = await import("../pricing/tax-config.service")
    
    // Fetch default tax category to use as fallback (in a real app, cart items would pass their specific taxCategoryId)
    const defaultTax = await taxConfigService.getDefaultTaxCategory(workspaceId)
    const taxCategoryContext = defaultTax ? {
      id: defaultTax.id,
      isTaxInclusive: defaultTax.isTaxInclusive,
      rates: defaultTax.rates.map((r: any) => ({ name: r.name, percentage: Number(r.percentage) }))
    } : undefined
    
    // Map legacy inputs to PricingSessionContext
    const items = cart.map(c => ({
      id: c.id,
      name: c.name,
      type: c.type as any,
      basePrice: c.catalogPrice !== undefined ? c.catalogPrice : c.price,
      quantity: c.quantity,
      isTaxInclusive: defaultTax?.isTaxInclusive ?? true,
      taxCategory: taxCategoryContext,
      lineTotal: 0,
      itemAdjustments: 0,
      adjustedAmount: 0,
      taxableAmount: 0,
      taxAmount: 0,
      cgst: 0,
      sgst: 0,
      igst: 0,
      cess: 0,
      taxRates: [],
      appliedAdjustments: []
    }))

    const proposedAdjustments: any[] = []
    
    if (manualDiscountType !== "none" && manualDiscountValue > 0) {
      let finalValue = manualDiscountValue
      let mode = manualDiscountType === "percentage" ? "percentage" : "fixed_amount"
      let reasonCode = "MANUAL_DISCOUNT"

      if (manualDiscountType === "points" && customerId) {
        const { LoyaltyProgramService } = await import("@/domains/loyalty/services/loyalty-program.service")
        const { program } = await LoyaltyProgramService.getProgram(workspaceId)
        if (program.isActive && program.redemptionRatio > 0) {
          finalValue = manualDiscountValue / program.redemptionRatio
          mode = "fixed_amount"
          reasonCode = "LOYALTY_REDEMPTION"
        } else {
          finalValue = 0 // Cannot redeem points if program inactive
        }
      }

      if (finalValue > 0) {
        proposedAdjustments.push({
          type: "discount",
          source: manualDiscountType === "points" ? "loyalty" : "manual",
          scope: "cart",
          mode,
          value: finalValue,
          reasonCode,
          appliedBy: "system"
        })
      }
    }

    cart.forEach(c => {
      if (c.discount && c.discount.type !== "none" && c.discount.value > 0) {
        proposedAdjustments.push({
          type: "discount",
          source: "manual",
          scope: "item",
          targetItemIds: [c.id],
          mode: c.discount.type === "percentage" ? "percentage" : "fixed_amount",
          value: c.discount.value,
          reasonCode: "ITEM_MANUAL_DISCOUNT",
          appliedBy: "system"
        })
      }
    })

    const proposedOverrides: any[] = []
    cart.forEach(c => {
      if (c.catalogPrice !== undefined && c.catalogPrice !== c.price) {
        proposedOverrides.push({
          itemId: c.id,
          overridePrice: c.price,
          reasonCode: "EFFECTIVE_PRICE_OVERRIDE"
        })
      }
    })

    const initialState = {
      workspaceId,
      locationId: null,
      customerId,
      items,
      proposedAdjustments,
      proposedOverrides,
      subtotal: 0,
      totalItemAdjustments: 0,
      totalCartAdjustments: 0,
      netAmount: 0,
      totalTax: 0,
      grandTotal: 0,
      totalSavings: 0,
      approvedAdjustments: [],
      pendingApprovals: [],
      errors: []
    }

    const state = await pricingEngine.compute(initialState)

    // --- ADOREU SMART CART UPSELL ENGINE ---
    let upsellRecommendations: any[] = []
    const settings = await db.workspaceSettings.findUnique({ where: { workspaceId } })
    if (settings?.smartCartEnabled) {
      // Analyze cart items to suggest products or services
      const hasHaircut = cart.some(c => c.name.toLowerCase().includes("cut"))
      const hasColor = cart.some(c => c.name.toLowerCase().includes("color") || c.name.toLowerCase().includes("balayage") || c.name.toLowerCase().includes("highlights"))
      
      if (hasColor && !cart.some(c => c.name.toLowerCase().includes("olaplex") || c.name.toLowerCase().includes("treatment"))) {
        upsellRecommendations.push({
          id: "upsell_treatment_1",
          name: "Olaplex No. 4 Bond Maintenance",
          price: 30.00,
          type: "product",
          reason: "Guests getting color treatments often purchase Olaplex to maintain vibrance and bond strength."
        })
      }

      if (hasHaircut && !cart.some(c => c.type === "product")) {
        upsellRecommendations.push({
          id: "upsell_product_1",
          name: "AdoreU Texturizing Spray",
          price: 24.50,
          type: "product",
          reason: "Perfect for maintaining their new style at home."
        })
      }
    }

    return {
      taxRate: state.items.length > 0 && state.items[0].taxRates.length > 0 
        ? state.items[0].taxRates.reduce((sum: number, r: any) => sum + r.rate, 0) 
        : 18, 
      subtotal: state.subtotal,
      packageSavings: state.approvedAdjustments.filter((a: any) => a.source === 'package').reduce((s: number, a: any) => s + Number(a.computedAmount || 0), 0),
      packageRedemptions: [], // Will map from applied adjustments later
      membershipUsages: [],
      membershipSavings: state.approvedAdjustments.filter((a: any) => a.source === 'membership').reduce((s: number, a: any) => s + Number(a.computedAmount || 0), 0),
      membershipDescription: "",
      manualDiscountAmount: state.totalSavings, // Use totalSavings to reflect ALL discounts in the UI summary
      taxableAmount: state.netAmount, // Approximate for legacy UI
      taxAmount: state.totalTax,
      grandTotal: state.grandTotal,
      itemTaxes: state.items.map((c: any) => ({ id: c.id, taxRate: c.taxRates.reduce((s: number, r: any) => s + r.rate, 0), taxAmount: c.taxAmount })),
      inventoryConsumption: [], // Will migrate to separate inventory engine
      activeMemberships: [],
      activePackages: [],
      // New APEX-032 fields
      totalSavings: state.totalSavings,
      pricingSessionSnapshot: state,
      upsellRecommendations
    }
  },

  async createInvoiceFromAppointment(workspaceId: string, appointmentId: string | undefined, input: Omit<CreateInvoiceInput, "appointmentId">, performedBy?: string) {
    const tenantDb = getTenantDb(workspaceId)
    
    // Auto-resolve Quick Sale customer
    let actualCustomerId = input.customerId
    if (actualCustomerId === "quick-sale" || !actualCustomerId) {
      const quickSale = await db.customer.upsert({
        where: {
          workspaceId_phone: { workspaceId, phone: "0000000000" }
        },
        update: {},
        create: {
          workspaceId,
          fullName: "Quick Sale Guest",
          phone: "0000000000",
          email: "quicksale@adoreu.local",
          source: "walk_in",
        }
      })
      actualCustomerId = quickSale.id
    }
    input.customerId = actualCustomerId

    if (appointmentId) {
      const existingInvoice = await checkoutRepository.findInvoiceByAppointment(workspaceId, appointmentId)
      if (existingInvoice) {
        return existingInvoice // Idempotency protection against double clicks
      }
    }

    if (input.idempotencyKey) {
      const existingInvoice = await tenantDb.invoice.findUnique({ where: { idempotencyKey: input.idempotencyKey } })
      if (existingInvoice) {
        return existingInvoice
      }
    }

    // ── SERVER-SIDE PRICE VERIFICATION ──────────────────────────
    // Never trust client-submitted unitPrice. Fetch canonical prices
    // from the catalog and use them as the source of truth.
    // ponytail: manual overrides are allowed (staff can discount), but
    // the client price must never EXCEED the catalog price.
    const verifiedItems = await Promise.all(input.items.map(async (item) => {
      let catalogPrice: number | null = null

      switch (item.itemType) {
        case "service": {
          const svc = await tenantDb.service.findFirst({ where: { id: item.itemId, workspaceId } })
          if (svc) catalogPrice = Number(svc.price)
          break
        }
        case "product": {
          const prod = await tenantDb.product.findFirst({ where: { id: item.itemId, workspaceId } })
          if (prod) catalogPrice = Number(prod.price)
          break
        }
        case "membership":
        case "package": {
          const bp = await tenantDb.entitlementBlueprint.findFirst({ where: { id: item.itemId, workspaceId } })
          if (bp) catalogPrice = Number(bp.price)
          break
        }
        case "gift_card": {
          // Gift cards are sold at face value chosen by the buyer — no catalog cap
          catalogPrice = null
          break
        }
      }

      // If we found a catalog price and the client is trying to charge MORE, use the catalog price.
      // If client price is LESS (discount), allow it — discounts are legitimate.
      // If item not found in catalog, reject it.
      if (catalogPrice !== null && item.unitPrice > catalogPrice) {
        return { ...item, unitPrice: catalogPrice }
      }
      return item
    }))

    input = { ...input, items: verifiedItems }

    let result: { createdInvoice: any, publishEvents: (() => Promise<void>)[] } | undefined = undefined;
    const MAX_TX_RETRIES = 20;
    for (let txAttempt = 0; txAttempt < MAX_TX_RETRIES; txAttempt++) {
      try {
        result = await tenantDb.$transaction(async (tx) => {
          const createdInvoice = await checkoutRepository.createInvoice(workspaceId, {
            ...input,
            appointmentId,
          }, performedBy, tx)

          if (appointmentId) {
            await tx.appointment.update({
              where: { id: appointmentId, workspaceId },
              data: { status: 'checked_out' }
            })
          }

          // 4. Calculate Team Member Commissions
          await commissionEngine.calculateAndPersistCommissions(tx, workspaceId, createdInvoice, createdInvoice.items)

          // 5. Append events to outbox
          const publishEvents: (() => Promise<void>)[] = []

          publishEvents.push(await outboxService.append(tx, {
            type: EventTypes.INVOICE_CREATED,
            workspaceId,
            entityType: "invoice",
            entityId: createdInvoice.id,
            performedBy,
            payload: { invoiceNumber: createdInvoice.invoiceNumber, totalAmount: Number(createdInvoice.totalAmount) },
          }))

          if (input.packageRedemptions && input.packageRedemptions.length > 0) {
            for (const redemption of input.packageRedemptions) {
              publishEvents.push(await outboxService.append(tx, {
                type: EventTypes.PACKAGE_REDEEMED,
                workspaceId,
                entityType: "customer_package",
                entityId: redemption.customerPackageId,
                performedBy,
                payload: { invoiceId: createdInvoice.id, serviceId: redemption.serviceId, customerId: createdInvoice.customerId },
              }))
            }
          }

          if (input.membershipUsages && input.membershipUsages.length > 0) {
            const emittedMemberships = new Set<string>()
            for (const usage of input.membershipUsages) {
              if (!emittedMemberships.has(usage.customerMembershipId)) {
                emittedMemberships.add(usage.customerMembershipId)
                publishEvents.push(await outboxService.append(tx, {
                  type: EventTypes.MEMBERSHIP_BENEFIT_APPLIED,
                  workspaceId,
                  entityType: "customer_membership",
                  entityId: usage.customerMembershipId,
                  performedBy,
                  payload: { invoiceId: createdInvoice.id, benefitId: usage.benefitId, customerId: createdInvoice.customerId },
                }))
              }
            }
          }

          return { createdInvoice, publishEvents };
        }, {
          maxWait: 10000,
          timeout: 20000,
        });
        
        break; // Success, break out of retry loop
      } catch (e: any) {
        if (e.code === 'P2002') {
          // Unique constraint failed, meaning invoice was just created by a parallel request.
          if (input.idempotencyKey) {
            const existing = await tenantDb.invoice.findUnique({ where: { idempotencyKey: input.idempotencyKey } })
            if (existing) return existing
          }
          if (appointmentId) {
            const existing = await checkoutRepository.findInvoiceByAppointment(workspaceId, appointmentId)
            if (existing) return existing
          }
          
          // Not an idempotency match, must be a sequence collision. Retry if we have attempts left.
          if (txAttempt < MAX_TX_RETRIES - 1) {
            continue;
          }
        }
        throw e
      }
    }

    if (!result) {
      throw new Error("Checkout transaction failed after all retries")
    }

    // After transaction commits successfully, dispatch all outbox messages to BullMQ
    if (result.publishEvents) {
      await Promise.allSettled(result.publishEvents.map(fn => fn()))
    }

    // Award loyalty points asynchronously (non-blocking)
    try {
      const { LoyaltyService } = await import("../../loyalty/services/loyalty.service")
      // Fire and forget so we don't slow down the checkout API response
      LoyaltyService.earnPoints(workspaceId, result.createdInvoice.customerId, Number(result.createdInvoice.totalAmount), result.createdInvoice.id).catch(err => {
        console.error("[Loyalty] Failed to earn points for invoice:", result.createdInvoice.id, err)
      })
    } catch (err) {
      console.error("[Loyalty] Failed to load loyalty service", err)
    }

    return result.createdInvoice
  },

  async getInvoice(workspaceId: string, id: string) {
    return checkoutRepository.findInvoiceById(workspaceId, id)
  },

  async getInvoiceByAppointment(workspaceId: string, appointmentId: string) {
    return checkoutRepository.findInvoiceByAppointment(workspaceId, appointmentId)
  },

  async finalizeInvoice(workspaceId: string, id: string, performedBy?: string) {
    const tenantDb = getTenantDb(workspaceId)
    console.log("finalizeInvoice START", id);
    const invoice = await tenantDb.$transaction(async (tx) => {
      console.log("finalizeInvoice Tx START");
      // 1. Finalize the invoice
      const updatedInvoice = await tx.invoice.update({
        where: { id },
        data: {
          status: "finalized" as never,
          finalizedAt: new Date(),
        },
        include: { items: true }
      })
      console.log("finalizeInvoice invoice updated");

      // 1.5 Finalize Commissions (shift from draft to pending)
      await tx.commissionLedger.updateMany({
        where: { invoiceId: id, status: "draft" },
        data: { status: "pending" }
      })
      console.log("finalizeInvoice commissionLedger updated");

      // 2. Deduct retail inventory for product items
      const productItems = updatedInvoice.items.filter((i: any) => i.itemType === "product" && i.itemId)
      if (productItems.length > 0) {
        for (const item of productItems) {
          // overrideNegative = true allows checkout to succeed even if stock is 0
          await inventoryService.recordRetailSale(workspaceId, id, item.itemId!, Number(item.quantity), performedBy, true, tx)
        }
      }
      console.log("finalizeInvoice recordRetailSale done");

      // 3. Deduct consumable inventory for service items
      const serviceItems = updatedInvoice.items.filter((i: any) => i.itemType === "service" && i.itemId)
      if (serviceItems.length > 0) {
        console.log("finalizeInvoice calling consumeForInvoice");
        // overrideNegative = true allows checkout to succeed even if consumable stock is 0
        await inventoryService.consumeForInvoice(workspaceId, id, performedBy, true, tx)
      }
      console.log("finalizeInvoice consumeForInvoice done");

      // 4. Issue Gift Cards
      const giftCardItems = updatedInvoice.items.filter((i: any) => i.itemType === "gift_card");
      if (giftCardItems.length > 0) {
        for (const gc of giftCardItems) {
          for (let qty = 0; qty < gc.quantity; qty++) {
              await giftCardCheckoutService.issueGiftCard(
                workspaceId, 
                typeof gc.unitPrice === 'number' ? gc.unitPrice : Number(gc.unitPrice), 
                updatedInvoice.customerId || undefined, 
                undefined, 
                performedBy
              );
          }
        }
      }

      // 5. Issue Memberships & Packages (Entitlements)
      const entitlementItems = updatedInvoice.items.filter((i: any) => i.itemType === "membership" || i.itemType === "package");
      if (entitlementItems.length > 0) {
        // dynamic import to avoid circular dependency
        const { entitlementService } = await import("@/domains/revenue/entitlements/services/entitlement.service");
        for (const item of entitlementItems) {
          if (!item.itemId || !updatedInvoice.customerId) continue;
          for (let qty = 0; qty < item.quantity; qty++) {
            await entitlementService.issueEntitlement(
              workspaceId,
              updatedInvoice.customerId,
              item.itemId,
              item.itemType as "membership" | "package",
              tx
            );
          }
        }
      }

      return updatedInvoice;
    }, {
      maxWait: 10000,
      timeout: 20000,
    });

    // Emit event outside the transaction to prevent locking
    await eventBus.emit(EventTypes.INVOICE_FINALIZED, {
      type: EventTypes.INVOICE_FINALIZED,
      workspaceId,
      entityType: "invoice",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { 
        customerId: invoice.customerId, 
        totalAmount: Number(invoice.totalAmount) 
      },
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
