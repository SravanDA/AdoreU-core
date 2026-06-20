import { z } from "zod"

export const membershipBenefitSchema = z.object({
  benefitType: z.enum(["discount_percentage", "discount_fixed", "free_sessions", "priority_booking"]),
  value: z.number().min(0),
  description: z.string().max(255).optional(),
  categoryId: z.string().optional(),
  serviceId: z.string().optional(),
  maxUsesPerCycle: z.number().int().min(1).optional(),
})

export const createMembershipPlanSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().max(500).optional(),
  billingCycle: z.enum(["monthly", "quarterly", "semi_annual", "annual"]),
  price: z.number().min(0),
  validityDays: z.number().int().min(1, "Validity must be at least 1 day"),
  isActive: z.boolean().default(true),
  benefits: z.array(membershipBenefitSchema).optional(),
})

export const issueMembershipSchema = z.object({
  customerId: z.string().min(1),
  planId: z.string().min(1),
  startDate: z.coerce.date().default(() => new Date()),
  paidAmount: z.number().min(0),
})

export type MembershipBenefitInput = z.infer<typeof membershipBenefitSchema>
export type CreateMembershipPlanInput = z.infer<typeof createMembershipPlanSchema>
export type IssueMembershipInput = z.infer<typeof issueMembershipSchema>
