import { z } from "zod"

export const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(50),
  sortOrder: z.number().int().min(0).default(0),
})

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(50).optional(),
  sortOrder: z.number().int().min(0).optional(),
})

export const createServiceSchema = z.object({
  name: z.string().min(1, "Service name is required").max(100),
  description: z.string().max(500).optional(),
  durationMinutes: z.number().int().min(5, "Minimum 5 minutes").max(480, "Maximum 8 hours"),
  price: z.number().min(0, "Price cannot be negative"),
  priceType: z.enum(["fixed", "starting_from", "variable"]).default("fixed"),
  categoryId: z.string().cuid().optional(),
  availableFor: z.enum(["everyone", "females", "males"]).default("everyone"),
  extraTimeType: z.enum(["processing", "blocked", "none"]).default("none"),
  extraTimeMinutes: z.number().int().min(0).optional(),
  onlineBookingEnabled: z.boolean().default(true),
  commissionEnabled: z.boolean().default(true),
  depositRequired: z.boolean().default(false),
  depositAmount: z.number().min(0).optional(),
  sortOrder: z.number().int().min(0).default(0),
})

export const updateServiceSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional().nullable(),
  durationMinutes: z.number().int().min(5).max(480).optional(),
  price: z.number().min(0).optional(),
  priceType: z.enum(["fixed", "starting_from", "variable"]).optional(),
  categoryId: z.string().cuid().optional().nullable(),
  availableFor: z.enum(["everyone", "females", "males"]).optional(),
  extraTimeType: z.enum(["processing", "blocked", "none"]).optional(),
  extraTimeMinutes: z.number().int().min(0).optional().nullable(),
  onlineBookingEnabled: z.boolean().optional(),
  commissionEnabled: z.boolean().optional(),
  depositRequired: z.boolean().optional(),
  depositAmount: z.number().min(0).optional().nullable(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
  recommendedRebookWeeks: z.number().int().min(1).max(52).optional().nullable(),
})

export const assignStaffSchema = z.object({
  staffId: z.string().cuid("Invalid staff ID"),
  durationOverride: z.number().int().min(5).max(480).optional(),
  priceOverride: z.number().min(0).optional(),
})

export type CreateCategorySchema = z.infer<typeof createCategorySchema>
export type UpdateCategorySchema = z.infer<typeof updateCategorySchema>
export type CreateServiceSchema = z.infer<typeof createServiceSchema>
export type UpdateServiceSchema = z.infer<typeof updateServiceSchema>
export type AssignStaffSchema = z.infer<typeof assignStaffSchema>
