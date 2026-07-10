// AdoreU — Entitlement Service
// Handles generation and redemption of memberships and packages securely.

import { db } from "@/lib/db"

export const entitlementService = {
  /**
   * Issues a CustomerEntitlement when a Membership or Package is bought.
   */
  async issueEntitlement(workspaceId: string, customerId: string, blueprintId: string, type: "membership" | "package", tx?: any) {
    const tenantDb = tx ?? db
    
    const blueprint = await tenantDb.entitlementBlueprint.findFirst({
      where: { id: blueprintId, workspaceId, type }
    })
    
    if (!blueprint) {
      throw new Error(`Blueprint ${blueprintId} of type ${type} not found`)
    }

    let endDate = null
    if (blueprint.validityDays) {
      const d = new Date()
      d.setDate(d.getDate() + blueprint.validityDays)
      endDate = d
    }

    const entitlement = await tenantDb.customerEntitlement.create({
      data: {
        workspaceId,
        ownerId: customerId,
        blueprintId,
        status: "active",
        currentPeriodStart: new Date(),
        currentPeriodEnd: endDate || new Date("2099-12-31"),
        autoRenew: blueprint.billingCycle === "monthly" || blueprint.billingCycle === "yearly"
      }
    })

    return entitlement
  },

  /**
   * Redeems a session from a package. Blocks if exhausted.
   */
  async redeemPackageSession(workspaceId: string, entitlementId: string, serviceId: string, invoiceId: string, tx?: any) {
    const tenantDb = tx ?? db
    
    // Use an interactive transaction for locking
    return await tenantDb.$transaction(async (innerTx: any) => {
      const entitlement = await innerTx.customerEntitlement.findFirst({
        where: { id: entitlementId, workspaceId },
        include: { blueprint: { include: { benefits: true } } }
      })

      if (!entitlement) throw new Error("Entitlement not found")
      if (entitlement.status !== "active") throw new Error("Package is not active")
      if (entitlement.blueprint.type !== "package") throw new Error("Entitlement is not a package")

      // Package logic: find the benefit matching the service
      const benefit = entitlement.blueprint.benefits.find((b: any) => b.serviceId === serviceId && b.benefitType === "service_allowance")
      if (!benefit) throw new Error("Service is not covered by this package")

      // Calculate usages from ledger
      const usages = await innerTx.entitlementLedgerEntry.aggregate({
        where: {
          entitlementId: entitlement.id,
          blueprintBenefitId: benefit.id,
        },
        _sum: { timesUsed: true }
      })

      const totalUsed = usages._sum.timesUsed || 0
      const limit = benefit.maxUsesPerCycle || 0

      if (limit > 0 && totalUsed >= limit) {
        throw new Error(`Package exhausted. Limit of ${limit} sessions reached.`)
      }

      // Add a ledger entry
      await innerTx.entitlementLedgerEntry.create({
        data: {
          entitlementId: entitlement.id,
          beneficiaryId: entitlement.ownerId, // Typically the owner is the beneficiary for now
          blueprintBenefitId: benefit.id,
          transactionId: invoiceId,
          timesUsed: 1,
          cycleStartDate: entitlement.currentPeriodStart,
        }
      })

      // Check if this was the last session, and if so, mark exhausted
      if (limit > 0 && totalUsed + 1 >= limit) {
         // Are there other benefits in this package with remaining sessions?
         // Simplification: packages usually only have 1 benefit in AdoreU right now.
         await innerTx.customerEntitlement.update({
            where: { id: entitlement.id },
            data: { status: "expired" as const }
         })
      }

      return true
    })
  },

  /**
   * Redeems a benefit from a membership.
   */
  async redeemMembershipBenefit(workspaceId: string, entitlementId: string, benefitId: string, invoiceId: string, tx?: any) {
    const tenantDb = tx ?? db
    
    return await tenantDb.$transaction(async (innerTx: any) => {
      const entitlement = await innerTx.customerEntitlement.findFirst({
        where: { id: entitlementId, workspaceId },
        include: { blueprint: { include: { benefits: true } } }
      })

      if (!entitlement) throw new Error("Entitlement not found")
      if (entitlement.status !== "active") throw new Error("Membership is not active")

      const benefit = entitlement.blueprint.benefits.find((b: any) => b.id === benefitId)
      if (!benefit) throw new Error("Benefit not found in membership")

      // Memberships might have cycle-based limits
      if (benefit.maxUsesPerCycle && benefit.maxUsesPerCycle > 0) {
         const usages = await innerTx.entitlementLedgerEntry.aggregate({
            where: {
              entitlementId: entitlement.id,
              blueprintBenefitId: benefit.id,
              cycleStartDate: entitlement.currentPeriodStart,
            },
            _sum: { timesUsed: true }
          })
          
          const totalUsed = usages._sum.timesUsed || 0
          if (totalUsed >= benefit.maxUsesPerCycle) {
            throw new Error(`Membership benefit exhausted for current billing cycle. Limit of ${benefit.maxUsesPerCycle} reached.`)
          }
      }

      await innerTx.entitlementLedgerEntry.create({
        data: {
          entitlementId: entitlement.id,
          beneficiaryId: entitlement.ownerId,
          blueprintBenefitId: benefit.id,
          transactionId: invoiceId,
          timesUsed: 1,
          cycleStartDate: entitlement.currentPeriodStart,
        }
      })

      return true
    })
  }
}
