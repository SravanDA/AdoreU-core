import { z } from "zod"

export const createProductSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  price: z.number().min(0, "Price cannot be negative"),
  costPrice: z.number().min(0).optional(),
  sku: z.string().max(50).optional(),
  barcode: z.string().max(50).optional(),
  categoryId: z.string().cuid().optional().nullable(),
  brand: z.string().max(100).optional().nullable(),
  isTaxable: z.boolean().default(true),
  taxRateId: z.string().cuid().optional().nullable(),
  supplier: z.string().max(100).optional().nullable(),
  trackInventory: z.boolean().default(true),
  commissionEnabled: z.boolean().default(true),
  isActive: z.boolean().default(true),
})

export const updateProductSchema = createProductSchema.partial()

export type CreateProductSchema = z.infer<typeof createProductSchema>
export type UpdateProductSchema = z.infer<typeof updateProductSchema>
