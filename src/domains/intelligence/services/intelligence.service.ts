import { intelligenceRepository } from "../repositories/intelligence.repository"
import type { DailyBrief, IntelligenceOverview, Opportunity, Signal } from "../types/intelligence.types"
import { db } from "@/lib/db"

export const intelligenceService = {
  async getTodayOverview(workspaceId: string): Promise<IntelligenceOverview> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const endOfDay = new Date()
    endOfDay.setHours(23, 59, 59, 999)

    // 1. Fetch Operations Stats (for potential brief synthesis)
    const [appointments, signals, opportunities] = await Promise.all([
      db.appointment.findMany({
        where: {
          workspaceId,
          startsAt: { gte: today, lte: endOfDay },
          status: { notIn: ["cancelled", "no_show"] }
        },
        include: { customer: true, appointmentServices: true }
      }),
      intelligenceRepository.getActiveSignals(workspaceId, 20),
      intelligenceRepository.getActiveOpportunities(workspaceId, 20)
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

    // Pulse
    const staffBooked = new Set(appointments.map(a => a.primaryStaffId)).size
    // In MVP we just use critical signals to determine pulse risk
    if (criticalSignal && criticalSignal.type === "staff_overbooked") {
      s3 = "The schedule is heavily compressed this afternoon."
    } else if (criticalSignal && criticalSignal.type === "low_stock") {
      s3 = "Retail stock for signature treatments is running low."
    }

    const summaryText = [s1, s2, s3].filter(Boolean).join(" ")

    const brief: DailyBrief = {
      summaryText,
      appointmentsCount: appointments.length,
      walkinsCount: appointments.filter(a => a.type === 'walk_in').length,
      opportunitiesCount: opportunities.length,
      signalsCount: signals.length,
    }

    return {
      brief,
      priority,
      priorityType,
      opportunities: displayOpportunities,
      signals: displaySignals,
    }
  },

  async dismissSignal(workspaceId: string, signalId: string) {
    return intelligenceRepository.dismissSignal(workspaceId, signalId)
  },

  async actionOpportunity(workspaceId: string, opportunityId: string, userId?: string) {
    return intelligenceRepository.actionOpportunity(workspaceId, opportunityId, userId)
  }
}
