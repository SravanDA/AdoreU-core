import { z } from "zod"

export const packageBenefitSchema = z.object({
  benefitType: z.literal("service_allowance"),
  value: z.number().int().min(1, "Must have at least 1 session"),
  serviceId: z.string().cuid().optional().nullable(),
  categoryId: z.string().cuid().optional().nullable(),
}).refine(data => data.serviceId || data.categoryId, {
  message: "Must select a service or category",
  path: ["serviceId"]
})

export const createPackageSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  price: z.number().min(0, "Price cannot be negative"),
  validityDays: z.number().int().min(1).optional().nullable(),
  benefits: z.array(packageBenefitSchema).min(1, "Must have at least 1 benefit"),
  assetArtworkUrl: z.string().optional().nullable(),
})

export const updatePackageSchema = createPackageSchema.partial().extend({
  isActive: z.boolean().optional(),
})

export type CreatePackageSchema = z.infer<typeof createPackageSchema>
export type UpdatePackageSchema = z.infer<typeof updatePackageSchema>
