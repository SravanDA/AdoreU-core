// AdoreU — Team Domain Types

import type {
  TeamMember,
  TeamMemberRole,
  TeamMemberStatus,
  StaffSchedule,
  StaffCommissionRule,
  CommissionType,
} from "@prisma/client"

export type { TeamMember, TeamMemberRole, TeamMemberStatus, StaffSchedule, StaffCommissionRule, CommissionType }

export interface TeamMemberSummary {
  id: string
  fullName: string
  displayName: string | null
  phone: string | null
  email: string | null
  avatarUrl: string | null
  role: TeamMemberRole
  specialization: string | null
  status: TeamMemberStatus
  sortOrder: number
}

export interface TeamMemberWithSchedule extends TeamMember {
  schedules: StaffSchedule[]
  commissionRules: StaffCommissionRule[]
}

export interface CreateTeamMemberInput {
  fullName: string
  displayName?: string
  phone?: string
  email?: string
  role: TeamMemberRole
  specialization?: string
  avatarUrl?: string | null
  sortOrder?: number
}

export interface UpdateTeamMemberInput {
  fullName?: string
  displayName?: string | null
  phone?: string | null
  email?: string | null
  role?: TeamMemberRole
  specialization?: string | null
  avatarUrl?: string | null
  status?: TeamMemberStatus
  sortOrder?: number
}

export interface CreateScheduleInput {
  date: Date
  startsAt?: string   // "09:00"
  endsAt?: string     // "18:00"
  isOff?: boolean
  note?: string
}

export interface CreateCommissionRuleInput {
  commissionType: CommissionType
  rate: number
  categoryId?: string
  effectiveFrom: Date
  effectiveTo?: Date
}

export interface TeamListFilters {
  search?: string
  role?: TeamMemberRole
  status?: TeamMemberStatus
}
