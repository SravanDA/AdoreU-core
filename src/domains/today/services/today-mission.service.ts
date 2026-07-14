// AdoreU — Today Domain: Mission Service
// Owner: today domain
// Rule: Determines The One Thing. Excludes snoozed and dismissed actions.

import type { TodayAppointmentRow } from "../repositories/today-appointment.repository"
import type { TodayWorkspaceConfig } from "../repositories/today-workspace.repository"
import type { CustomerAtRiskRow, ExpiringEntitlementRow } from "../repositories/today-customer.repository"
import { actionRankerService, type ActionCandidate } from "@/shared/services/action-ranker.service"
import type {
  MissionData,
  OneThingAction,
  DayPhase,
  PendingCheckout,
} from "../types/owner-today.types"
import type { MissionTrends } from "../repositories/today-invoice.repository"
import { formatInTimeZone } from "date-fns-tz"
import { differenceInMinutes } from "date-fns"

export const todayMissionService = {
  /**
   * Computes the Mission zone data (Zone 2).
   * Fault-isolated. Determines DayPhase and The One Thing.
   */
  async compute(
    ownerFirstName: string,
    appointments: TodayAppointmentRow[],
    config: TodayWorkspaceConfig,
    snoozedIds: string[],
    dismissedIds: string[],
    customersAtRisk: CustomerAtRiskRow[],
    expiringEntitlements: ExpiringEntitlementRow[],
    pendingCheckouts: PendingCheckout[],
    trends: MissionTrends
  ): Promise<MissionData> {
    const now = new Date()
    const { phase, served, remaining, status } = determineDayArc(appointments, now)

    // 1. Generate Candidates
    const candidates = generateCandidates(
      appointments,
      customersAtRisk,
      expiringEntitlements,
      now,
      config.timezone
    )

    // 2. Filter out snoozed and dismissed
    const actionable = candidates.filter(
      (c) => !snoozedIds.includes(c.id) && !dismissedIds.includes(c.id)
    )

    // 3. Rank
    const ranked = actionRankerService.rank(actionable, config.businessType)

    // 4. Select The One Thing (Highest score)
    const oneThing = ranked.length > 0 ? buildOneThingAction(ranked[0]) : null

    // 5. Construct Narrative
    let greeting = ""
    const hour = parseInt(formatInTimeZone(now, config.timezone, "H"), 10)
    if (hour < 12) greeting = `Good morning, ${ownerFirstName}`
    else if (hour < 17) greeting = `Good afternoon, ${ownerFirstName}`
    else greeting = `Good evening, ${ownerFirstName}`

    let dayArcNarrative = ""
    if (phase === "morning") {
      dayArcNarrative = `${remaining} ahead · ₹${(remaining * config.averageTicketValue).toLocaleString()} capacity today`
    } else if (phase === "active") {
      const statusText = status === "on_track" ? "on track" : status === "running_behind" ? "running a little behind" : "behind schedule"
      dayArcNarrative = `${served} served · ${remaining} remaining · ${statusText}`
    } else {
      dayArcNarrative = `Today's done. ${served} appointments completed.`
    }

    return {
      greeting,
      dayArcNarrative,
      dayArcData: { served, remaining, phase, operationalStatus: status },
      oneThing,
      brief: oneThing ? null : "All critical operations handled. Focus on the floor.",
      pendingCheckouts: phase === "closing" ? pendingCheckouts : [],
      tomorrowSummary: phase === "closing" ? { appointmentCount: 15, vipCount: 2 } : undefined,
      topServices: trends.topServices,
      topTeam: trends.topTeam,
    }
  },
}

// ─── Internal Computation ─────────────────────────────────────────────────────

function determineDayArc(
  appointments: TodayAppointmentRow[],
  now: Date
) {
  const total = appointments.length
  if (total === 0) return { phase: "morning" as DayPhase, served: 0, remaining: 0, status: "on_track" as const }

  const served = appointments.filter((a) => a.status === "completed" || a.status === "checked_out").length
  const remaining = total - served
  const progressPercent = served / total

  let phase: DayPhase = "active"
  if (progressPercent < 0.3 && now.getHours() < 12) phase = "morning"
  else if (progressPercent > 0.9 || (remaining === 0 && now.getHours() >= 16)) phase = "closing"

  // Status computation
  let status: "on_track" | "running_behind" | "behind_schedule" = "on_track"
  const lateAppointments = appointments.filter((a) => a.status === "in_service" && a.actualDurationMinutes && a.actualDurationMinutes > a.estimatedDurationMinutes + 10)
  
  if (lateAppointments.length >= 2) status = "behind_schedule"
  else if (lateAppointments.length === 1) status = "running_behind"

  return { phase, served, remaining, status }
}

// ─── Candidate Generation ─────────────────────────────────────────────────────

type RawCandidate = ActionCandidate & {
  source: "operational" | "customer" | "revenue" | "relationship" | "growth"
  headline: string
  context: string
  ctaLabel: string
  ctaType: any
  phone?: string
  customerId?: string
  preparedExecutionType: any
  templateKey?: string
  snoozeable: boolean
}

function generateCandidates(
  appointments: TodayAppointmentRow[],
  customersAtRisk: CustomerAtRiskRow[],
  expiringEntitlements: ExpiringEntitlementRow[],
  now: Date,
  timezone: string
): RawCandidate[] {
  const candidates: RawCandidate[] = []

  // 1. Customers At Risk
  customersAtRisk.forEach((car) => {
    candidates.push({
      id: `car-${car.customerId}`,
      priority: 2, // HIGH-VALUE
      annualRevenue: car.annualRevenue,
      confidencePercent: 92,
      effortMinutes: 2,
      source: "customer",
      headline: `Call ${car.fullName.split(" ")[0]} — ${car.overdueByDays} days overdue`,
      context: `Usual rhythm is every ${car.expectedRhythmDays} days. ₹${car.annualRevenue.toLocaleString()} annual value.`,
      ctaLabel: "Send WhatsApp",
      ctaType: "whatsapp",
      phone: car.phone || undefined,
      customerId: car.customerId,
      preparedExecutionType: "whatsapp",
      templateKey: "recovery_overdue",
      snoozeable: true,
    })
  })

  // 2. Expiring Entitlements
  expiringEntitlements.forEach((ent) => {
    candidates.push({
      id: `ent-${ent.customerId}-${ent.entitlementName}`,
      priority: 2,
      annualRevenue: ent.annualRevenue,
      confidencePercent: 88,
      effortMinutes: 2,
      source: "customer",
      headline: `Renew ${ent.customerName.split(" ")[0]}'s ${ent.entitlementName}`,
      context: `Expires in ${ent.daysUntilExpiry} days. Has ${ent.sessionCount ?? "unlimited"} sessions remaining.`,
      ctaLabel: "Send Renewal",
      ctaType: "whatsapp",
      phone: ent.customerPhone,
      customerId: ent.customerId,
      preparedExecutionType: "whatsapp",
      templateKey: "renewal_reminder",
      snoozeable: true,
    })
  })

  return candidates
}

function buildOneThingAction(candidate: RawCandidate & { score: number }): OneThingAction {
  return {
    id: candidate.id,
    headline: candidate.headline,
    context: candidate.context,
    impact: {
      customerAnnualRevenue: candidate.annualRevenue,
      effortMinutes: candidate.effortMinutes,
      confidencePercent: candidate.confidencePercent,
      whyNow: candidate.headline,
    },
    source: candidate.source,
    urgencyLevel: candidate.priority === 1 ? "critical" : candidate.priority === 2 ? "high" : "medium",
    primaryCta: {
      label: candidate.ctaLabel,
      type: candidate.ctaType,
      phone: candidate.phone,
      customerId: candidate.customerId,
    },
    preparedExecution: {
      type: candidate.preparedExecutionType,
      ...(candidate.preparedExecutionType === "whatsapp" && {
        whatsapp: {
          phone: candidate.phone || "",
          message: `Hi, it's been a while. Would you like to book your next visit?`,
          templateKey: candidate.templateKey || "default",
        }
      })
    },
    snoozeable: candidate.snoozeable,
  }
}
