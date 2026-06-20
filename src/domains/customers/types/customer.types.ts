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
}

// ─── Input Types ─────────────────────────────────────────────

export interface CreateCustomerInput {
  fullName: string
  phone: string
  email?: string
  gender?: Gender
  dateOfBirth?: Date
  displayName?: string
  address?: string
  notes?: string
  source?: CustomerSource
  referredById?: string
}

export interface UpdateCustomerInput {
  fullName?: string
  displayName?: string | null
  phone?: string
  email?: string | null
  gender?: Gender | null
  dateOfBirth?: Date | null
  address?: string | null
  notes?: string | null
}

export interface CreateMemoryInput {
  category: MemoryCategory
  content: string
  isCritical?: boolean
}

export interface CreateInteractionInput {
  type: InteractionType
  direction: InteractionDirection
  content?: string
}
