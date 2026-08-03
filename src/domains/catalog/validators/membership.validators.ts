import { z } from "zod"

export const benefitSchema = z.object({
  benefitType: z.enum(["service_allowance", "discount", "wallet_credit"]),
  value: z.number().min(0),
  maxUsesPerCycle: z.number().int().min(1).optional().nullable(),
  serviceId: z.string().cuid().optional().nullable(),
  categoryId: z.string().cuid().optional().nullable(),
})

export const createMembershipSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  price: z.number().min(0, "Price cannot be negative"),
  billingCycle: z.string().min(1, "Billing cycle is required"),
  validityDays: z.number().int().min(1).optional().nullable(),
  assetArtworkUrl: z.string().optional().nullable(),
  benefits: z.array(benefitSchema).optional(),
})

export const updateMembershipSchema = createMembershipSchema.partial().extend({
  isActive: z.boolean().optional(),
})

export type CreateMembershipSchema = z.infer<typeof createMembershipSchema>
export type UpdateMembershipSchema = z.infer<typeof updateMembershipSchema>
