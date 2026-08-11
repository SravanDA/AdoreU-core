// AdoreU — Owner Intelligence Types
// Purpose: Full data contract for the Owner Today Dashboard
// Matches the 5-section operational dashboard layout.

import type { ScoredOpportunity } from "./action-engine.types"

// ─── Sparkline ────────────────────────────────────────────────

export interface SparklinePoint {
  day: string
  value: number
}

// ─── Metric Cards (Section 2) ─────────────────────────────────

export interface MetricCard {
  label: string
  value: string
  trend: string            // e.g. "+12% vs last Monday"
  trendDirection: "up" | "down" | "neutral"
  sparkline: SparklinePoint[]
  subtext?: string         // e.g. "5 open slots"
}

export interface BusinessHealthCard extends MetricCard {
  score: number            // 0–100
  reasons: string[]        // e.g. ["Strong Revenue", "Weak Rebooking"]
}

export interface DashboardMetrics {
  businessHealth: BusinessHealthCard
  todayRevenue: MetricCard
  appointmentsToday: MetricCard
  quickSales: MetricCard
  avgRating: MetricCard
}

// ─── Priority Customer (Section 3 — left) ────────────────────

export interface PriorityCustomer {
  id: string
  name: string
  isVip: boolean
  avatarUrl?: string | null
  lastVisitDaysAgo: number
  visitRhythm: string      // "Usually visits every 28 days"
  packageStatus?: string   // e.g. "2 sessions remaining"
  membershipStatus?: string // e.g. "Expires in 4 days"
  reason: string           // "VIP overdue for a visit"
  potentialAnnualValue: number
  opportunityValue?: number
  recommendedActionLabel?: string // e.g. "Call to Renew"
  phone: string
}

// ─── Opportunities (Section 3 — center) ──────────────────────

export type OpportunityIcon =
  | "recover"
  | "fill"
  | "trend"
  | "membership"
  | "package"

export interface OpportunityItem {
  id: string
  icon: OpportunityIcon
  title: string
  description: string
}

// ─── Today At A Glance (Section 3 — right) ───────────────────

export interface GlanceItem {
  label: string
  count: number
  icon: "vip" | "birthday" | "anniversary" | "rebook" | "membership" | "package"
}

// ─── Business Signals (Section 4) ────────────────────────────

export type SignalStatusType = "critical" | "positive" | "neutral"

export interface SignalCard {
  label: string
  status: string           // "At Risk" | "Positive" | "Good"
  statusType: SignalStatusType
  trend: string            // "-6% this month"
  sparkline: SparklinePoint[]
}

// ─── Upcoming Timeline (Section 5) ───────────────────────────

export interface UpcomingAppointment {
  id: string
  timeLabel: string        // "10:00 AM"
  customerName: string
  customerInitials: string
  customerAvatarUrl?: string | null
  isVip: boolean
  serviceName: string
  staffName: string
}

// ─── Root Dashboard Type ──────────────────────────────────────

export interface OwnerTodayDashboard {
  userName: string
  workspaceName: string
  metrics: DashboardMetrics
  oneThing: ScoredOpportunity | null
  priority: PriorityCustomer | null
  opportunities: ScoredOpportunity[]
  glance: GlanceItem[]
  signals: SignalCard[]
  upcoming: UpcomingAppointment[]
}

// ─── Legacy types (kept for compatibility during transition) ──

export interface OwnerDailyBrief {
  theOpen: string
  thePulse: string
  theException: string
}

export interface BusinessHealthIndicator {
  dimension: "Revenue" | "Demand" | "Retention" | "Team" | "Assets"
  status: "healthy" | "warning" | "critical"
  value: string
  label: string
}

export interface OwnerDecision {
  id: string
  type: "revenue" | "retention" | "capacity" | "team" | "inventory"
  title: string
  description: string
  impact: string
  primaryActionLabel: string
  secondaryActionLabel: string
}

export interface OwnerIntelligenceOverview {
  brief: OwnerDailyBrief
  health: BusinessHealthIndicator[]
  oneThing: OwnerDecision | null
  decisions: OwnerDecision[]
}
