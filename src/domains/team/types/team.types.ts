// AdoreU — Team Domain Types

import type {
  TeamMember,
  TeamMemberRole,
  TeamMemberStatus,
  StaffSchedule,
  StaffCommissionRule,
  CommissionType,
  SkillLevel,
  StaffCertification,
  StaffMemory,
  StaffMemoryCategory,
  StaffMemoryImportance
} from "@prisma/client"

export type { TeamMember, TeamMemberRole, TeamMemberStatus, StaffSchedule, StaffCommissionRule, CommissionType }

export interface TeamMemberSummary {
  id: string
  fullName: string
  displayName: string | null
  phone: string | null
  email: string | null
  avatarUrl: string | null
  roleId: string | null
  roleLegacy: TeamMemberRole | null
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
  roleId?: string
  roleLegacy?: TeamMemberRole
  specialization?: string
  avatarUrl?: string | null
  sortOrder?: number
  bookingColor?: string
  employmentStartDate?: Date
  employmentEndDate?: Date
  employmentType?: any
  country?: string
  externalId?: string
  additionalPhone?: string
  isBookable?: boolean
}

export interface UpdateTeamMemberInput {
  fullName?: string
  displayName?: string | null
  phone?: string | null
  email?: string | null
  roleId?: string | null
  roleLegacy?: TeamMemberRole | null
  specialization?: string | null
  avatarUrl?: string | null
  status?: TeamMemberStatus
  sortOrder?: number
  bookingColor?: string | null
  bio?: string | null
  dateOfBirth?: Date | null
  emergencyContactName?: string | null
  emergencyContactPhone?: string | null
  communicationPreference?: string | null
  internalNotes?: string | null
  employmentStartDate?: Date | null
  employmentEndDate?: Date | null
  employmentType?: any
  country?: string | null
  externalId?: string | null
  additionalPhone?: string | null
  isBookable?: boolean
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
  roleId?: string
  status?: TeamMemberStatus
}

export interface CreateStaffCertificationInput {
  name: string
  issuedBy?: string | null
  issuedAt?: Date | null
  expiresAt?: Date | null
}

export interface UpdateStaffServiceInput {
  serviceId: string
  durationOverride?: number | null
  priceOverride?: number | null
  skillLevel?: SkillLevel
  priority?: number
  confidenceScore?: number | null
  isSpecialty?: boolean
}
