// AdoreU — Action Engine Types
// Phase 2: Opportunity & Action Engine

export type ActionCategory = "revenue_recovery" | "capacity_recovery" | "customer_value" | "operational_risk"

export type OpportunityIcon = "recover" | "fill" | "trend" | "membership" | "package" | "vip" | "alert"

export type RecommendedActionType = "call" | "whatsapp" | "book" | "review" | "promote"

export interface ActionPayload {
  type: RecommendedActionType
  label: string
  // If call/whatsapp, phone number
  // If book, customerId
  phone?: string
  customerId?: string
  staffId?: string
}

export interface OpportunityDetailContext {
  customer?: {
    id: string
    name: string
    avatarUrl?: string | null
    isVip: boolean
    ltv: number
    lastVisitDaysAgo: number | null
    visitRhythm?: string
    phone?: string
  }
  expectedValue: number
  recommendedAction: ActionPayload
}

export interface ScoredOpportunity {
  id: string
  category: ActionCategory
  icon: OpportunityIcon
  title: string
  description: string
  
  // Scoring
  impactScore: number // 0-100 (Financial or operational impact)
  urgencyScore: number // 0-100 (Time sensitivity)
  revenueScore: number // 0-100 (Direct revenue potential)
  confidenceScore: number // 0-100 (Probability of success)
  finalScore: number // Weighted composite score
  
  // Values
  potentialValue: number
  
  // Detail Payload
  details: OpportunityDetailContext
}
