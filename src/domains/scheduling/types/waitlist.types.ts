import { z } from "zod"

export const createWaitlistEntrySchema = z.object({
  customerId: z.string(),
  serviceId: z.string().optional().nullable(),
  staffId: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  preferredDate: z.union([z.date(), z.string()]).optional().nullable(),
  preferredTime: z.string().optional().nullable(), // e.g., "morning", "afternoon", "evening", "any"
})

export type CreateWaitlistEntryInput = z.infer<typeof createWaitlistEntrySchema>

export interface WaitlistSlotInfo {
  date: Date
  staffId: string
  serviceId?: string
  timeStr?: string // e.g., "14:00"
}
