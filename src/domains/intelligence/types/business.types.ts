// AdoreU — Business Operating System Types
// Purpose: Complete data contract for the Business domain.
// Principle: Decisions > Analytics > Data (Product Constitution §1)

// ─── Health Engine ──────────────────────────────────────────────

export type HealthStatus = "excellent" | "healthy" | "watch" | "at_risk" | "critical"

export interface BusinessHealthScore {
  status: HealthStatus
  mainStrength: string   // e.g. "Strong Retention"
  mainConcern: string    // e.g. "Weak Utilization"
  computedAt: string     // ISO timestamp
}

// ─── Capacity Intelligence ──────────────────────────────────────

export interface CapacityIntelligence {
  availableHoursThisWeek: number
  bookedHoursThisWeek: number
  utilizationPercent: number
  emptyCapacityValue: number // Monetary value left on the table
  peakDays: string[]
  deadDays: string[]
  overloadedStaff: string[]
  underutilizedStaff: string[]
  futureCapacityForecast: "expanding" | "stable" | "contracting"
}

// ─── Service Intelligence ───────────────────────────────────────

export interface ServiceIntelligence {
  mostProfitableServiceId: string
  fastestGrowingServiceId: string
  highestRetentionServiceId: string
  highestRebookingServiceId: string
  highestInventoryConsumptionServiceId: string
  mostStaffDependentServiceId: string
}

// ─── Operational Excellence ─────────────────────────────────────

export interface OperationalExcellence {
  averageServiceDelayMinutes: number
  appointmentCompletionRate: number // 0-100%
  checkoutCompletionRate: number // 0-100%
  rebookingCompliance: number // 0-100%
  noShowTrend: "increasing" | "stable" | "decreasing"
  staffUtilizationHealth: HealthStatus
  resourceUtilizationHealth: HealthStatus
}

// ─── Revenue Intelligence ───────────────────────────────────────

export interface RevenueBreakdown {
  services: number
  products: number
  memberships: number
  packages: number
}

export interface RevenuePeriod {
  current: number
  previous: number
  changePercent: number
  direction: "up" | "down" | "stable"
}

export interface RevenueIntelligence {
  today: RevenuePeriod
  week: RevenuePeriod
  month: RevenuePeriod
  breakdown: RevenueBreakdown
  avgBillValue: number
  avgBillTrend: "up" | "down" | "stable"
  collectionRate: number  // 0-100 (% paid vs total invoiced)
  discountRate: number    // 0-100 (% discounted vs subtotal)
  outstandingBalance: number
  forecast7d: number      // projected revenue from booked appointments
  revenueAtRisk: number   // revenue from at-risk/overdue customers
  estimatedProfit: EstimatedProfit
}

export interface EstimatedProfit {
  revenue: number
  commissions: number
  productCosts: number
  knownExpenses: number
  estimatedProfit: number
  estimatedMarginPercent: number
  completeness: "revenue_only" | "partial" | "good" | "complete"
  missingComponents: string[]
}

// ─── Retention Intelligence ─────────────────────────────────────

export type CustomerHealthState =
  | "champion"
  | "healthy"
  | "active"
  | "new"
  | "at_risk"
  | "overdue"
  | "lost"

export interface CustomerSegmentDistribution {
  state: CustomerHealthState
  count: number
  percentage: number
  revenueAtRisk: number // for at_risk/overdue/lost
}

export interface RetentionIntelligence {
  retentionRate: number        // 0-100
  retentionTrend: "improving" | "stable" | "declining"
  rebookingRate: number        // 0-100 (completed visits with future booking)
  segments: CustomerSegmentDistribution[]
  championsCount: number
  atRiskCount: number
  overdueCount: number
  lostCount: number
  recoveredThisMonth: number
  churnVelocity: number        // customers moving to at_risk/overdue per week
  topAtRiskCustomers: AtRiskCustomer[]
}

export interface AtRiskCustomer {
  id: string
  name: string
  phone: string
  isVip: boolean
  lifetimeValue: number
  lastVisitDaysAgo: number
  expectedRhythmDays: number
  riskLevel: "at_risk" | "overdue" | "lost"
  potentialAnnualValue: number
}

// ─── Growth Engine ──────────────────────────────────────────────

export interface GrowthIntelligence {
  growthScore: number                // 0-100
  growthTrend: "accelerating" | "steady" | "decelerating" | "contracting"
  newCustomersThisMonth: number
  newCustomersLastMonth: number
  newCustomerVelocity: number        // % change
  referralsThisMonth: number
  referralRate: number               // % of new customers from referrals
  membershipNetGrowth: number        // new - cancelled
  reactivationsThisMonth: number
  topGrowthSignal: string | null     // e.g. "Hair Coloring is your fastest-growing category"
  topGrowthRisk: string | null       // e.g. "Referral rate declining"
}

// ─── Risk Engine ────────────────────────────────────────────────

export type RiskCategory =
  | "revenue"
  | "customer"
  | "staff"
  | "capacity"
  | "inventory"
  | "satisfaction"
  | "operational"

export type RiskSeverity = "low" | "medium" | "high" | "critical"

export interface BusinessRisk {
  id: string
  category: RiskCategory
  severity: RiskSeverity
  title: string
  description: string
  impact: number           // 0-100
  probability: number      // 0-100
  timeSensitivity: number  // 0-100
  confidence: number       // 0-100
  compositeScore: number   // 0-100 weighted
  recommendation: string
  entityType?: string
  entityId?: string
}

// ─── Decision Engine ────────────────────────────────────────────

export type DecisionCategory = "revenue" | "retention" | "growth" | "operations" | "team"
export type DecisionTimeHorizon = "today" | "this_week" | "this_month" | "this_quarter"
export type DecisionUrgency = "immediate" | "soon" | "planned"
export type DecisionStatus =
  | "proposed"
  | "accepted"
  | "waiting_for_outcome"
  | "completed"
  | "dismissed"
  | "snoozed"
  | "expired"

export interface SuccessCriteria {
  eventType: string
  targetId?: string
  windowDays: number
  requiredCount?: number
}

export type ActionType = 
  | "communication"
  | "workflow"
  | "inventory"
  | "schedule"
  | "customer"
  | "campaign"
  | "membership"
  | "package"
  | "financial"

export interface BusinessDecision {
  id: string
  
  // Source
  sourceType: "opportunity" | "signal" | "risk" | "system"
  sourceId?: string
  
  // Content
  title: string
  description: string
  reasoning: string
  
  // Leverage Metrics
  estimatedImpact: number // currency value
  effortMinutes: number
  confidence: number // 0-100
  leverageScore: number // (Impact * Confidence * Urgency) / Effort
  
  // Classification
  category: DecisionCategory
  timeHorizon: DecisionTimeHorizon
  urgency: DecisionUrgency
  
  // Lifecycle
  status: DecisionStatus
  proposedAt: string
  acceptedAt?: string
  completedAt?: string
  snoozedUntil?: string
  
  // Action
  recommendedAction: {
    type: ActionType
    label: string
    medium?: "call" | "whatsapp" | "book" | "promote" | "adjust" | "reorder" | "custom"
    phone?: string
    customerId?: string
  }
  successCriteria: SuccessCriteria
}

// ─── Business Fitness (Apple Health for Salon) ─────────────────

export interface BusinessFitnessDimension {
  name: "Relationships" | "Rebooking" | "Team" | "Reputation" | "Revenue Quality" | "Operations"
  currentScore: number // 0-100
  previousScore: number // 0-100
}

export interface BusinessFitnessInsight {
  type: "gain" | "risk"
  dimension: string
  delta: number
  explanation: string
}

export interface BusinessFitnessData {
  overallScore: number // 0-100
  dimensions: BusinessFitnessDimension[]
  biggestGain: BusinessFitnessInsight | null
  biggestRisk: BusinessFitnessInsight | null
  recommendedAction: string | null
}

// ─── Business OS V1 (Complete Operating System Contract) ────────

export interface Opportunity {
  id: string
  title: string
  potentialRevenue: number
  difficulty: "easy" | "medium" | "hard"
  confidence: number // 0-100
  cta: string
}

export interface RevenueIntelligenceView {
  qualityScore: number // 0-100
  expectedRevenue: number
  revenueAtRisk: number
  recoveryPotential: number
  // Revenue streams breakdown (from RevenueIntelligence)
  breakdown?: { services: number; products: number; memberships: number; packages: number }
  // Data for the line chart (Cost Structure style reference)
  historicalTrend: { label: string; value: number; compareValue: number }[]
  // Data for the dial (Overall Revenue style reference)
  dialMetric: { current: number; target: number; label: string }
}

export interface CustomerIntelligenceView {
  funnel: {
    new: number
    active: number
    healthy: number
    atRisk: number
    overdue: number
    lost: number
  }
  vipCount: number
}

export interface TeamIntelligenceView {
  utilizationScore: number
  topPerformer: { name: string; metric: string } | null
  needsAttention: { name: string; metric: string } | null
  capacityWarning: { name: string; metric: string } | null
}

export interface OperationalIntelligenceView {
  score: number // 0-100
  inventoryRiskLevel: "low" | "medium" | "high" | "critical"
  noShowRate: number
  cancellationRate: number
  stockoutRiskCount: number
}

export interface DecisionHistoryItem {
  id: string
  title: string
  impact: string
  completedAt: string
}

export interface BusinessOSState {
  fitness: BusinessFitnessData
  executiveSummary: string
  oneThing: BusinessDecision | null
  risks: BusinessSignal[] // Risk Engine output
  opportunities: Opportunity[]
  intelligence: {
    revenue: RevenueIntelligenceView
    customer: CustomerIntelligenceView
    team: TeamIntelligenceView
    operations: OperationalIntelligenceView
  }
  decisionHistory: DecisionHistoryItem[]
}

export interface BusinessSignal {
  id: string
  type: string
  severity: "info" | "warning" | "critical"
  title: string
  description: string
  createdAt: string
}
