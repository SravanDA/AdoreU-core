// AdoreU — Customer Domain Types
// Source: Phase 8 Schema Spec §8, Brain V3 §11

import type {
  Customer,
  RelationshipMemory,
  Feedback,
  InteractionLog,
  CustomerStatus,
  RelationshipHealth,
  Gender,
  CustomerSource,
  MemoryCategory,
  FeedbackStatus,
  FeedbackSentiment,
  InteractionType,
  InteractionDirection,
} from "@prisma/client"

// Re-export Prisma types
export type {
  Customer,
  RelationshipMemory,
  Feedback,
  InteractionLog,
  CustomerStatus,
  RelationshipHealth,
  Gender,
  CustomerSource,
  MemoryCategory,
  FeedbackStatus,
  FeedbackSentiment,
  InteractionType,
  InteractionDirection,
}

// ─── List / Summary Types ────────────────────────────────────

export interface CustomerSummary {
  id: string
  fullName: string
  displayName: string | null
  phone: string
  email: string | null
  gender: Gender | null
  relationshipHealth: RelationshipHealth
  isVip: boolean
  lastVisitDate: Date | null
  totalVisits: number
  lifetimeValue: number
  status: CustomerStatus
  createdAt: Date
}

export interface CustomerListFilters {
  search?: string
  health?: RelationshipHealth
  isVip?: boolean
  status?: CustomerStatus
  source?: CustomerSource
  ltvTier?: "zero" | "under5k" | "5k_25k" | "25k_1l" | "above1l"
  visitCountTier?: "first" | "2_5" | "6_20" | "above20"
  segment?: "all" | "due" | "at_risk" | "loyal" | "new" | "memberships"
  sortBy?: "name" | "ltv" | "lastVisit" | "visits"
  sortDir?: "asc" | "desc"
  page?: number
  pageSize?: number
}

export interface CustomerListResult {
  customers: CustomerSummary[]
  total: number
  page: number
  pageSize: number
}

// ─── Full Profile ────────────────────────────────────────────

export interface CustomerProfile extends Customer {
  memories: RelationshipMemory[]
  feedbacks: Feedback[]
  interactions: InteractionLog[]
  memberships?: any[]
  packages?: any[]
  purchasedVouchers?: any[]
}

// ─── Input Types ─────────────────────────────────────────────

export interface CreateCustomerInput {
  fullName: string
  phone: string
  telephone?: string | null
  email?: string | null
  gender?: Gender
  dateOfBirth?: Date
  displayName?: string
  addressLine1?: string | null
  addressLine2?: string | null
  city?: string | null
  state?: string | null
  postalCode?: string | null
  country?: string | null
  acceptsMarketingEmail?: boolean
  acceptsMarketingSms?: boolean
  notes?: string
  source?: CustomerSource
  referredById?: string
  pronouns?: string | null
  preferredLanguage?: string | null
  occupation?: string | null
  additionalEmail?: string | null
  additionalPhone?: string | null
  tags?: string[]
}

export interface UpdateCustomerInput {
  fullName?: string
  displayName?: string | null
  phone?: string
  telephone?: string | null
  email?: string | null
  gender?: Gender | null
  dateOfBirth?: Date | null
  addressLine1?: string | null
  addressLine2?: string | null
  city?: string | null
  state?: string | null
  postalCode?: string | null
  country?: string | null
  acceptsMarketingEmail?: boolean
  acceptsMarketingSms?: boolean
  notes?: string | null
  pronouns?: string | null
  preferredLanguage?: string | null
  occupation?: string | null
  additionalEmail?: string | null
  additionalPhone?: string | null
  tags?: string[]
}

export interface CreateMemoryInput {
  category: MemoryCategory
  content: string
  importance: "critical" | "important" | "contextual"
  title?: string
}

export interface CreateInteractionInput {
  type: InteractionType
  direction: InteractionDirection
  content?: string
}
