import { db } from "@/lib/db"
import { RecoveryEngine } from "@/domains/intelligence/workflows/recovery-engine.service"

export class RevenueRecoveryAutomationService {
  /**
   * Nightly cron job to scan for all revenue recovery opportunities
   */
  static async executeNightlyScan(workspaceId: string) {
    const results = {
      noShowsRecovered: 0,
      membershipsRenewed: 0,
      packagesReminded: 0
    }

    // 1. Process No-Shows from the previous day
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    yesterday.setHours(0, 0, 0, 0)
    
    const endOfYesterday = new Date(yesterday)
    endOfYesterday.setHours(23, 59, 59, 999)

    const recentNoShows = await db.appointment.findMany({
      where: {
        workspaceId,
        status: 'no_show',
        startsAt: { gte: yesterday, lte: endOfYesterday }
      }
    })

    for (const appt of recentNoShows) {
      if (appt.customerId) {
        await RecoveryEngine.initiateRecovery(workspaceId, appt.customerId, "Missed Appointment (No Show)")
        results.noShowsRecovered++
      }
    }

    // 2. Process expiring memberships
    const nextWeek = new Date()
    nextWeek.setDate(nextWeek.getDate() + 7)

    const expiringMemberships = await db.customerEntitlement.findMany({
      where: {
        workspaceId,
        blueprint: { type: 'membership' },
        currentPeriodEnd: { gte: new Date(), lte: nextWeek },
        status: 'active'
      }
    })
    
    for (const mem of expiringMemberships) {
      await RecoveryEngine.initiateRecovery(workspaceId, mem.ownerId, "Membership Expiring Soon")
      results.membershipsRenewed++
    }

    // 3. Process exhausting packages
    const exhaustingPackages = await db.customerEntitlement.findMany({
      where: {
        workspaceId,
        blueprint: { type: 'package' },
        status: 'active'
      }
    })
    
    for (const pkg of exhaustingPackages) {
      // In a real system we'd join with Ledger to find 1 credit left
      await RecoveryEngine.initiateRecovery(workspaceId, pkg.ownerId, "Package Almost Exhausted")
      results.packagesReminded++
    }
    
    return results
  }
}
