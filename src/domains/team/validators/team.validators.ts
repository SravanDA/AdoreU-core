import { z } from "zod"

export const createTeamMemberSchema = z.object({
  fullName: z.string().min(1, "Name is required").max(100),
  displayName: z.string().max(50).optional(),
  phone: z.string().min(10).max(15).regex(/^[+\d\s\-()]+$/).optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  roleId: z.string().optional(),
  roleLegacy: z.enum(["owner", "manager", "receptionist", "professional"]).optional(),
  title: z.string().max(100).optional(),
  specialization: z.string().max(100).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
  bookingColor: z.string().optional(),
  employmentStartDate: z.coerce.date().optional(),
  employmentEndDate: z.coerce.date().optional(),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "FREELANCE"]).optional(),
  country: z.string().optional(),
  externalId: z.string().optional(),
  additionalPhone: z.string().optional(),
  isBookable: z.boolean().default(true).optional(),
})

export const updateTeamMemberSchema = z.object({
  fullName: z.string().min(1).max(100).optional(),
  displayName: z.string().max(50).optional().nullable(),
  phone: z.string().min(10).max(15).regex(/^[+\d\s\-()]+$/).optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  roleId: z.string().optional().nullable(),
  roleLegacy: z.enum(["owner", "manager", "receptionist", "professional"]).optional().nullable(),
  title: z.string().max(100).optional().nullable(),
  specialization: z.string().max(100).optional().nullable(),
  avatarUrl: z.string().url().optional().nullable(),
  status: z.enum(["active", "inactive", "on_leave"]).optional(),
  sortOrder: z.number().int().min(0).optional(),
  // HR & Operational Fields
  employmentStartDate: z.coerce.date().optional().nullable(),
  employmentEndDate: z.coerce.date().optional().nullable(),
  bookingColor: z.string().optional().nullable(),
  bio: z.string().optional().nullable(),
  dateOfBirth: z.coerce.date().optional().nullable(),
  emergencyContactName: z.string().max(100).optional().nullable(),
  emergencyContactPhone: z.string().max(20).optional().nullable(),
  communicationPreference: z.string().optional().nullable(),
  internalNotes: z.string().optional().nullable(),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "FREELANCE"]).optional().nullable(),
  country: z.string().optional().nullable(),
  externalId: z.string().optional().nullable(),
  additionalPhone: z.string().optional().nullable(),
  isBookable: z.boolean().optional(),
})

export const createScheduleSchema = z.object({
  date: z.coerce.date(),
  startsAt: z.string().regex(/^\d{2}:\d{2}$/, "Format: HH:MM").optional(),
  endsAt: z.string().regex(/^\d{2}:\d{2}$/, "Format: HH:MM").optional(),
  isOff: z.boolean().default(false),
  note: z.string().max(200).optional(),
})

export const createCommissionRuleSchema = z.object({
  commissionType: z.enum(["percentage", "fixed"]),
  rate: z.number().min(0),
  categoryId: z.string().cuid().optional(),
  effectiveFrom: z.coerce.date(),
  effectiveTo: z.coerce.date().optional(),
})

export const teamListFiltersSchema = z.object({
  search: z.string().optional(),
  roleId: z.string().optional(),
  status: z.enum(["active", "inactive", "on_leave"]).optional(),
})

export const createStaffCertificationSchema = z.object({
  name: z.string().min(1, "Certification name is required"),
  issuedBy: z.string().optional().nullable(),
  issuedAt: z.coerce.date().optional().nullable(),
  expiresAt: z.coerce.date().optional().nullable(),
})

export const updateStaffServicesSchema = z.array(
  z.object({
    serviceId: z.string().cuid(),
    durationOverride: z.number().int().min(0).optional().nullable(),
    priceOverride: z.number().min(0).optional().nullable(),
    skillLevel: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional(),
    priority: z.number().int().optional(),
    confidenceScore: z.number().int().min(0).max(100).optional().nullable(),
    isSpecialty: z.boolean().optional(),
  })
)

export type CreateTeamMemberSchema = z.infer<typeof createTeamMemberSchema>
export type UpdateTeamMemberSchema = z.infer<typeof updateTeamMemberSchema>
export type CreateScheduleSchema = z.infer<typeof createScheduleSchema>
export type CreateCommissionRuleSchema = z.infer<typeof createCommissionRuleSchema>
export type CreateStaffCertificationSchema = z.infer<typeof createStaffCertificationSchema>
export type UpdateStaffServicesSchema = z.infer<typeof updateStaffServicesSchema>
