import { z } from "zod"

export const packageServiceSchema = z.object({
  serviceId: z.string().min(1, "Service is required"),
  sessionCount: z.number().int().min(1, "At least 1 session is required"),
})

export const createPackageDefinitionSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().max(500).optional(),
  price: z.number().min(0),
  validityDays: z.number().int().min(1, "Validity must be at least 1 day"),
  isActive: z.boolean().default(true),
  services: z.array(packageServiceSchema).min(1, "Package must include at least one service"),
})

export const issuePackageSchema = z.object({
  customerId: z.string().min(1),
  packageId: z.string().min(1),
  startDate: z.coerce.date().default(() => new Date()),
  paidAmount: z.number().min(0),
})

export type PackageServiceInput = z.infer<typeof packageServiceSchema>
export type CreatePackageDefinitionInput = z.infer<typeof createPackageDefinitionSchema>
export type IssuePackageInput = z.infer<typeof issuePackageSchema>
