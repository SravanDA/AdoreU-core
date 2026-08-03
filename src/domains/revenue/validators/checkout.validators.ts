import { z } from "zod"

export const createInvoiceSchema = z.object({
  customerId: z.string().min(1, "Customer ID is required"),
  appointmentId: z.string().optional(),
  idempotencyKey: z.string().optional(),
  items: z.array(z.object({
    itemType: z.enum(["service", "product", "package", "membership", "gift_card"]),
    itemId: z.string().min(1),
    itemName: z.string().min(1),
    quantity: z.number().min(1),
    unitPrice: z.number().min(0),
    taxRate: z.number().min(0).optional(),
    taxAmount: z.number().min(0).optional(),
    soldByStaffId: z.string().optional(),
    recommendedByStaffId: z.string().optional()
  })).min(1, "At least one item is required"),
  discountType: z.enum(["none", "fixed", "percentage", "points"]).optional(),
  discountValue: z.number().min(0).optional(),
  tipAmount: z.number().min(0).optional(),
  tipAllocations: z.array(z.object({
    staffId: z.string().min(1),
    amount: z.number().min(0)
  })).optional(),
  packageRedemptions: z.array(z.object({
    customerPackageId: z.string().min(1),
    serviceId: z.string().min(1)
  })).optional(),
  membershipUsages: z.array(z.object({
    customerMembershipId: z.string().min(1),
    benefitId: z.string().min(1)
  })).optional(),
  pricingSessionSnapshot: z.any().optional()
})

export const recordPaymentSchema = z.object({
  invoiceId: z.string().min(1, "Invoice ID is required"),
  amount: z.number().min(0.01, "Payment amount must be greater than 0"),
  method: z.enum(["cash", "card", "upi", "bank_transfer", "wallet", "other"]),
  referenceId: z.string().optional()
})
