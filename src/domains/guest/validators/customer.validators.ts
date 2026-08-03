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
  telephone: z.string().max(15).optional().nullable().or(z.literal("")),
  email: z.string().email("Invalid email").optional().nullable().or(z.literal("")),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
  dateOfBirth: z.coerce.date().optional(),
  displayName: z.string().max(50).optional(),
  addressLine1: z.string().max(300).optional(),
  addressLine2: z.string().max(300).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  postalCode: z.string().max(20).optional(),
  country: z.string().max(100).optional(),
  acceptsMarketingEmail: z.boolean().default(false).optional(),
  acceptsMarketingSms: z.boolean().default(false).optional(),
  notes: z.string().max(1000).optional(),
  source: z
    .enum(["walk_in", "referral", "online", "social", "other"])
    .default("walk_in"),
  referredById: z.string().cuid().optional(),
  pronouns: z.string().optional(),
  preferredLanguage: z.string().optional(),
  occupation: z.string().optional(),
  additionalEmail: z.string().email().optional().nullable().or(z.literal("")),
  additionalPhone: z.string().optional(),
  tags: z.array(z.string()).default([]),
  avatarUrl: z.string().url().optional().nullable().or(z.literal("")),
  taxId: z.string().max(50, "Tax ID too long").optional().nullable().or(z.literal("")),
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
  telephone: z.string().max(15).optional().nullable().or(z.literal("")),
  email: z.string().email().optional().nullable().or(z.literal("")),
  gender: z
    .enum(["male", "female", "other", "prefer_not_to_say"])
    .optional()
    .nullable(),
  dateOfBirth: z.coerce.date().optional().nullable(),
  addressLine1: z.string().max(300).optional().nullable(),
  addressLine2: z.string().max(300).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  state: z.string().max(100).optional().nullable(),
  postalCode: z.string().max(20).optional().nullable(),
  country: z.string().max(100).optional().nullable(),
  acceptsMarketingEmail: z.boolean().optional(),
  acceptsMarketingSms: z.boolean().optional(),
  notes: z.string().max(1000).optional().nullable(),
  pronouns: z.string().optional().nullable(),
  preferredLanguage: z.string().optional().nullable(),
  occupation: z.string().optional().nullable(),
  additionalEmail: z.string().email().optional().nullable().or(z.literal("")),
  additionalPhone: z.string().optional().nullable(),
  tags: z.array(z.string()).optional(),
  avatarUrl: z.string().url().optional().nullable().or(z.literal("")),
  taxId: z.string().max(50, "Tax ID too long").optional().nullable().or(z.literal("")),
})

export const customerListFiltersSchema = z.object({
  search: z.string().optional(),
  health: z
    .enum(["healthy", "active", "at_risk", "overdue", "lost"])
    .optional(),
  isVip: z.boolean().optional(),
  status: z.enum(["active", "inactive", "archived"]).optional(),
  source: z.enum(["walk_in", "referral", "online", "social", "other"]).optional(),
  ltvTier: z.enum(["zero", "under5k", "5k_25k", "25k_1l", "above1l"]).optional(),
  visitCountTier: z.enum(["first", "2_5", "6_20", "above20"]).optional(),
  sortBy: z.enum(["name", "ltv", "lastVisit", "visits"]).optional(),
  sortDir: z.enum(["asc", "desc"]).optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(25),
})

export const createMemorySchema = z.object({
  customerId: z.string(),
  category: z.enum([
    "preference",
    "sensitivity",
    "appearance",
    "hospitality",
    "life_event",
    "relationship",
    "formula",
    "conversation"
  ]),
  content: z.string().min(1, "Memory content is required").max(1000),
  importance: z.enum(["critical", "important", "contextual"]).default("contextual"),
  title: z.string().optional(),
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
