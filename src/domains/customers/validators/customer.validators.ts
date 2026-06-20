// AdoreU — Customer Domain Validators (Zod)
// Source: Engineering Constitution — every server action validated with Zod

import { z } from "zod"

export const createCustomerSchema = z.object({
  fullName: z.string().min(1, "Name is required").max(100, "Name too long"),
  phone: z
    .string()
    .min(10, "Phone must be at least 10 digits")
    .max(15, "Phone too long")
    .regex(/^[+\d\s\-()]+$/, "Invalid phone format"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
  dateOfBirth: z.coerce.date().optional(),
  displayName: z.string().max(50).optional(),
  address: z.string().max(300).optional(),
  notes: z.string().max(1000).optional(),
  source: z
    .enum(["walk_in", "referral", "online", "social", "other"])
    .default("walk_in"),
  referredById: z.string().cuid().optional(),
})

export const updateCustomerSchema = z.object({
  fullName: z.string().min(1).max(100).optional(),
  displayName: z.string().max(50).optional().nullable(),
  phone: z
    .string()
    .min(10)
    .max(15)
    .regex(/^[+\d\s\-()]+$/)
    .optional(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  gender: z
    .enum(["male", "female", "other", "prefer_not_to_say"])
    .optional()
    .nullable(),
  dateOfBirth: z.coerce.date().optional().nullable(),
  address: z.string().max(300).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
})

export const customerListFiltersSchema = z.object({
  search: z.string().optional(),
  health: z
    .enum(["healthy", "active", "at_risk", "overdue", "lost"])
    .optional(),
  isVip: z.boolean().optional(),
  status: z.enum(["active", "inactive", "archived"]).optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(25),
})

export const createMemorySchema = z.object({
  category: z.enum([
    "personal",
    "service",
    "behavioral",
    "medical",
    "allergy",
    "other",
  ]),
  content: z.string().min(1, "Memory content is required").max(1000),
  isCritical: z.boolean().default(false),
})

export const createInteractionSchema = z.object({
  type: z.enum(["call", "message", "whatsapp", "email", "note"]),
  direction: z.enum(["inbound", "outbound", "internal"]),
  content: z.string().max(2000).optional(),
})

export type CreateCustomerSchema = z.infer<typeof createCustomerSchema>
export type UpdateCustomerSchema = z.infer<typeof updateCustomerSchema>
export type CustomerListFiltersSchema = z.infer<typeof customerListFiltersSchema>
export type CreateMemorySchema = z.infer<typeof createMemorySchema>
export type CreateInteractionSchema = z.infer<typeof createInteractionSchema>
