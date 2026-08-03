import { z } from "zod"

export const createGiftCardSchema = z.object({
  code: z.string().min(1, "Code is required").max(50),
  originalValue: z.number().min(0, "Value cannot be negative"),
  expiresAt: z.string().datetime().optional().nullable().transform(val => val ? new Date(val) : undefined),
  recipientName: z.string().max(100).optional().nullable(),
  recipientEmail: z.string().email().optional().nullable().or(z.literal("")),
  message: z.string().max(500).optional().nullable(),
  assetArtworkUrl: z.string().optional().nullable(),
})

export const updateGiftCardSchema = createGiftCardSchema.partial().extend({
  isActive: z.boolean().optional(),
})

export type CreateGiftCardSchema = z.infer<typeof createGiftCardSchema>
export type UpdateGiftCardSchema = z.infer<typeof updateGiftCardSchema>
