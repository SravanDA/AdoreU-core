import { z } from "zod"

export const businessProfileSchema = z.object({
  brandName: z.string().min(1, "Brand name is required"),
  legalName: z.string().optional(),
  taxId: z.string().optional(),
  primaryPhone: z.string().optional(),
  supportEmail: z.string().email("Invalid email format").optional().or(z.literal("")),
  website: z.string().url("Invalid URL format").optional().or(z.literal("")),
  gstNumber: z.string().optional(),
  panNumber: z.string().optional(),
  fssai: z.string().optional(),
  businessRegistrationNumber: z.string().optional(),
  currency: z.enum(["INR", "USD", "EUR"]).optional(),
  invoiceSettings: z.object({
    prefix: z.string().optional(),
    numberingStrategy: z.string().optional(),
    receiptPreferences: z.object({
      showLogo: z.boolean().default(true),
      showAddress: z.boolean().default(true),
      showGst: z.boolean().default(true),
      showQr: z.boolean().default(false),
      showStaffName: z.boolean().default(true),
      showNotes: z.boolean().default(false),
      showSignature: z.boolean().default(false),
    }).optional()
  }).optional()
})

export type BusinessProfileInput = z.infer<typeof businessProfileSchema>

export const guestExperienceSettingsSchema = z.object({
  onlineBookingEnabled: z.boolean().default(false),
  depositRequired: z.boolean().default(false),
  bookingConfirmationsEnabled: z.boolean().default(true),
  remindersEnabled: z.boolean().default(true),
  followUpsEnabled: z.boolean().default(false),
  suggestedServicesEnabled: z.boolean().default(false),
})

export type GuestExperienceSettingsInput = z.infer<typeof guestExperienceSettingsSchema>

export const toggleExtensionSchema = z.object({
  extensionId: z.string(),
  enabled: z.boolean(),
})

export const workspacePreferencesSchema = z.object({
  autoLockTimeout: z.number().int().min(1).max(1440).optional(),
  calendarInterval: z.number().int().min(5).max(60).optional(),
  bookingBuffer: z.number().int().min(0).max(60).optional(),
  allowStaffLogin: z.boolean().optional(),
  requireApproval: z.boolean().optional(),
})

export type WorkspacePreferencesInput = z.infer<typeof workspacePreferencesSchema>
