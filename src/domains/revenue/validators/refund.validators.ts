import { z } from "zod"

export const fullRefundSchema = z.object({
  invoiceId: z.string().min(1, "Invoice ID is required"),
  reason: z.string().min(1, "Reason is required"),
})

export type FullRefundInput = z.infer<typeof fullRefundSchema>

export const itemRefundSchema = z.object({
  invoiceId: z.string().min(1, "Invoice ID is required"),
  itemsToRefund: z.array(z.object({
    invoiceItemId: z.string().min(1, "Invoice Item ID is required"),
    refundAmount: z.number().min(0, "Refund amount must be positive")
  })).min(1, "At least one item must be refunded"),
  reason: z.string().min(1, "Reason is required"),
})

export type ItemRefundInput = z.infer<typeof itemRefundSchema>
