import { z } from "zod"

export const createTeamMemberSchema = z.object({
  fullName: z.string().min(1, "Name is required").max(100),
  displayName: z.string().max(50).optional(),
  phone: z.string().min(10).max(15).regex(/^[+\d\s\-()]+$/).optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  role: z.enum(["owner", "manager", "receptionist", "professional"]),
  specialization: z.string().max(100).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
})

export const updateTeamMemberSchema = z.object({
  fullName: z.string().min(1).max(100).optional(),
  displayName: z.string().max(50).optional().nullable(),
  phone: z.string().min(10).max(15).regex(/^[+\d\s\-()]+$/).optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  role: z.enum(["owner", "manager", "receptionist", "professional"]).optional(),
  specialization: z.string().max(100).optional().nullable(),
  avatarUrl: z.string().url().optional().nullable(),
  status: z.enum(["active", "inactive", "on_leave"]).optional(),
  sortOrder: z.number().int().min(0).optional(),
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
  role: z.enum(["owner", "manager", "receptionist", "professional"]).optional(),
  status: z.enum(["active", "inactive", "on_leave"]).optional(),
})

export type CreateTeamMemberSchema = z.infer<typeof createTeamMemberSchema>
export type UpdateTeamMemberSchema = z.infer<typeof updateTeamMemberSchema>
export type CreateScheduleSchema = z.infer<typeof createScheduleSchema>
export type CreateCommissionRuleSchema = z.infer<typeof createCommissionRuleSchema>
