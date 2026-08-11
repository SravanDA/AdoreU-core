import { intelligenceRepository } from "../repositories/intelligence.repository"
import type { DailyBrief, IntelligenceOverview, Opportunity, Signal } from "../types/intelligence.types"
import { db } from "@/lib/db"

export const intelligenceService = {
  async getTodayOverview(workspaceId: string): Promise<IntelligenceOverview> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const endOfDay = new Date()
    endOfDay.setHours(23, 59, 59, 999)

    // 1. Fetch Operations Stats and Health Snapshot
    const [appointments, signals, opportunities, healthSnapshot] = await Promise.all([
      db.appointment.findMany({
        where: {
          workspaceId,
          startsAt: { gte: today, lte: endOfDay },
          status: { notIn: ["cancelled", "no_show"] }
        },
        include: { customer: true, appointmentServices: true }
      }),
      intelligenceRepository.getActiveSignals(workspaceId, 20),
      intelligenceRepository.getActiveOpportunities(workspaceId, 20),
      db.healthSnapshot.findFirst({
        where: { workspaceId, type: 'business' },
        orderBy: { snapshotAt: 'desc' }
      })
    ])

    // Sort opportunities and signals by createdAt ascending for tie-breaking
    opportunities.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    signals.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())

    // 2. Evaluate "One Thing" Selection Hierarchy
    let priority: Opportunity | Signal | null = null
    let priorityType: "opportunity" | "signal" | "none" = "none"

    const getHighestValueOpp = (type: string) => {
      const ops = opportunities.filter(o => o.type === type)
      if (ops.length === 0) return null
      return ops.reduce((prev, current) => 
        (Number(prev.potentialValue || 0) >= Number(current.potentialValue || 0)) ? prev : current
      )
    }

    const getFirstSignal = (type: string, severity?: string) => {
      return signals.find(s => (severity ? s.severity === severity : true) && (type ? s.type === type : true)) || null
    }

    // 1. Critical Customer Retention: VIP At Risk
    const vipAtRisk = getHighestValueOpp("vip_at_risk")
    // 2. Critical Revenue Risk: Membership Expiring
    const membershipExpiringOpp = getHighestValueOpp("membership_expiring")
    const membershipExpiringSignal = getFirstSignal("membership_expiring")
    // 3. High-Value Upsell: Package Renewal
    const packageRenewal = getHighestValueOpp("package_renewal")
    // 4. Operational Crisis: Critical Signals
    const criticalSignal = getFirstSignal("", "critical")
    // 5. Standard Recovery: Lost Customer Recovery
    const lostRecovery = getHighestValueOpp("lost_customer_recovery")
    // 6. Standard Upsell: Membership Upsell
    const membershipUpsell = getHighestValueOpp("membership_upsell")
    // 7. Awareness: VIP Visit Today
    const vipVisitSignal = getFirstSignal("vip_visit_today")

    if (vipAtRisk) {
      priority = vipAtRisk; priorityType = "opportunity"
    } else if (membershipExpiringOpp) {
      priority = membershipExpiringOpp; priorityType = "opportunity"
    } else if (membershipExpiringSignal) {
      priority = membershipExpiringSignal; priorityType = "signal"
    } else if (packageRenewal) {
      priority = packageRenewal; priorityType = "opportunity"
    } else if (criticalSignal) {
      priority = criticalSignal; priorityType = "signal"
    } else if (lostRecovery) {
      priority = lostRecovery; priorityType = "opportunity"
    } else if (membershipUpsell) {
      priority = membershipUpsell; priorityType = "opportunity"
    } else if (vipVisitSignal) {
      priority = vipVisitSignal; priorityType = "signal"
    }

    // Filter out priority item
    const displayOpportunities = opportunities
      .filter(o => priorityType !== "opportunity" || o.id !== priority?.id)
      .slice(0, 3) // Max 3 opportunities
    const displaySignals = signals
      .filter(s => priorityType !== "signal" || s.id !== priority?.id)
      .slice(0, 5) // Max 5 signals

    // 3. Generate Daily Brief
    let s1 = "It's a standard operational day."
    let s2 = ""
    let s3 = ""

    // Highlight
    const vipAppointments = appointments.filter(a => a.customer?.isVip)
    if (vipAppointments.length > 0) {
      s1 = `${vipAppointments.length === 1 ? 'One' : vipAppointments.length} VIP ${vipAppointments.length === 1 ? 'customer is' : 'customers are'} visiting today.`
    }

    // Risk
    const expiringMemberships = opportunities.filter(o => o.type === 'membership_expiring').length + signals.filter(s => s.type === 'membership_expiring').length
    const atRiskVips = opportunities.filter(o => o.type === 'vip_at_risk').length
    if (expiringMemberships > 0) {
      s2 = `${expiringMemberships === 1 ? 'One membership expires' : expiringMemberships + ' memberships expire'} this week.`
    } else if (atRiskVips > 0) {
      s2 = `${atRiskVips === 1 ? 'One' : atRiskVips} high-value customer has not returned recently.`
    }

    // Pulse based on real predictive health
    const staffBooked = new Set(appointments.map(a => a.primaryStaffId)).size
    
    if (healthSnapshot) {
      const factors = healthSnapshot.factors as any
      if (healthSnapshot.status === 'critical') {
        s3 = "Business health is critical. Focus on revenue-generating opportunities immediately."
      } else if (healthSnapshot.status === 'at_risk') {
        if (factors?.revenue === 'needs_attention') s3 = "Revenue projections are trending below target for the month."
        else if (factors?.operations === 'low_volume') s3 = "Booking volume is unusually low for this period."
        else s3 = "Business health is at risk. Monitor upcoming bookings closely."
      } else if (healthSnapshot.status === 'stable') {
        s3 = "Operations are stable and tracking well against monthly targets."
      }
    } else {
      // Fallback if no projection has run yet
      if (criticalSignal && criticalSignal.type === "staff_overbooked") {
        s3 = "The schedule is heavily compressed this afternoon."
      } else if (criticalSignal && criticalSignal.type === "low_stock") {
        s3 = "Retail stock for signature treatments is running low."
      }
    }

    const summaryText = [s1, s2, s3].filter(Boolean).join(" ")

    const brief: DailyBrief = {
      summaryText,
      appointmentsCount: appointments.length,
      quicksalesCount: appointments.filter(a => a.type === 'walk_in').length,
      opportunitiesCount: opportunities.length,
      signalsCount: signals.length,
    }

    // 4. Calculate Hourly Performance
    const hourlyPerformanceMap = new Map<number, { bookings: number, revenue: number }>()
    for (let i = 8; i <= 20; i++) {
      hourlyPerformanceMap.set(i, { bookings: 0, revenue: 0 })
    }

    appointments.forEach(a => {
      const hour = a.startsAt.getHours()
      if (hourlyPerformanceMap.has(hour)) {
        const current = hourlyPerformanceMap.get(hour)!
        current.bookings += 1
        const apptRev = a.appointmentServices?.reduce((sum, s) => sum + Number(s.price || 0), 0) || 0
        current.revenue += apptRev
      }
    })

    const hourlyPerformance = Array.from(hourlyPerformanceMap.entries()).map(([hour, stats]) => {
      const period = hour >= 12 ? 'pm' : 'am'
      const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour)
      return {
        time: `${displayHour}${period}`,
        bookings: stats.bookings,
        revenue: stats.revenue
      }
    })

    return {
      brief,
      priority,
      priorityType,
      opportunities: displayOpportunities,
      signals: displaySignals,
      hourlyPerformance,
    }
  },

  async dismissSignal(workspaceId: string, signalId: string) {
    return intelligenceRepository.dismissSignal(workspaceId, signalId)
  },

  async actionOpportunity(workspaceId: string, opportunityId: string, userId?: string) {
    return intelligenceRepository.actionOpportunity(workspaceId, opportunityId, userId)
  }
}
