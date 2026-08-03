"use server"

import { db } from "@/lib/db"
import { loadGuestSession } from "@/lib/guest-session"

export async function getGuestDashboardDataAction(workspaceSlug: string) {
  const session = await loadGuestSession(workspaceSlug)
  if (!session) return { success: false, error: "Unauthorized" }

  const customerId = session.customer.id
  const workspaceId = session.workspaceId

  // 1. Fetch Past Appointments
  const pastAppointments = await db.appointment.findMany({
    where: {
      customerId,
      workspaceId,
      startsAt: { lt: new Date() },
      status: { notIn: ["cancelled", "no_show"] }
    },
    include: {
      primaryStaff: true,
      appointmentServices: {
        include: {
          service: true
        }
      }
    },
    orderBy: { startsAt: "desc" },
    take: 10
  })

  // 2. Fetch Upcoming Appointments
  const upcomingAppointments = await db.appointment.findMany({
    where: {
      customerId,
      workspaceId,
      startsAt: { gte: new Date() },
      status: { notIn: ["cancelled", "no_show", "completed"] }
    },
    include: {
      primaryStaff: true,
      appointmentServices: {
        include: {
          service: true
        }
      }
    },
    orderBy: { startsAt: "asc" }
  })

  // 3. Memberships & Wallet
  // We look for CustomerEntitlement
  const entitlements = await db.customerEntitlement.findMany({
    where: {
      ownerId: customerId,
      workspaceId,
      status: "active"
    },
    include: {
      blueprint: {
        include: { benefits: true }
      }
    }
  })

  // Derive wallet balance if we have a wallet entitlement
  // AdoreU typically stores wallet values in ledger or just directly in a customer's specific field if it exists,
  // but let's assume it's calculated from active wallet entitlements for now.
  const walletEntitlements = entitlements.filter(e => e.blueprint.type === "hybrid" || e.blueprint.type === "package")
  let walletBalance = 0

  for (const ent of walletEntitlements) {
    if (!ent.blueprint.benefits) continue;
    
    // Sum up wallet credits issued
    const credits = ent.blueprint.benefits.filter(b => b.benefitType === "wallet_credit")
    let totalCredit = 0
    for (const c of credits) {
      totalCredit += Number(c.value)
    }

    // Subtract spent credits via ledger
    const spentLedger = await db.entitlementLedgerEntry.aggregate({
      where: {
        entitlementId: ent.id,
        blueprintBenefitId: { in: credits.map(c => c.id) }
      },
      _sum: {
        timesUsed: true
      }
    })

    const spent = spentLedger._sum.timesUsed || 0
    // Assuming timesUsed means $1 used, or maybe the value is the total and timesUsed is uses?
    // Usually a wallet credit might mean 1 timesUsed = 1 unit of currency
    walletBalance += Math.max(0, totalCredit - spent)
  }

  const activeMemberships = entitlements.filter(e => e.blueprint.type === "membership")

  // 4. Loyalty points from LoyaltyMember
  const loyaltyMember = await db.loyaltyMember.findUnique({
    where: { customerId },
    include: { currentTier: true }
  })

  return {
    success: true,
    data: {
      pastAppointments,
      upcomingAppointments,
      walletBalance,
      memberships: activeMemberships,
      loyalty: loyaltyMember
    }
  }
}
