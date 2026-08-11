import { z } from "zod"

export const appointmentServiceItemSchema = z.object({
  serviceId: z.string().min(1, "Invalid service ID"),
  staffId: z.string().min(1, "Invalid staff ID"),
  resourceId: z.string().optional(),
  durationMinutes: z.number().int().min(5).max(480).optional(),
  price: z.number().min(0).optional(),
})

export const bookAppointmentSchema = z.object({
  customerId: z.string().min(1, "Invalid customer ID").optional(),
  primaryStaffId: z.string().min(1, "Invalid staff ID"),
  resourceId: z.string().optional(),
  startsAt: z.coerce.date(),
  type: z.enum(["scheduled", "walk_in", "blocked"]).default("scheduled"),
  notes: z.string().max(500).optional(),
  services: z.array(appointmentServiceItemSchema).default([]),
  durationMinutes: z.number().int().optional(),
  overrideConflict: z.boolean().optional().default(false),
  seriesId: z.string().optional(),
}).refine((data) => {
  if (data.type !== "blocked" && data.services.length === 0) {
    return false;
  }
  return true;
}, { message: "At least one service is required", path: ["services"] });

export const bookSeriesSchema = bookAppointmentSchema.extend({
  frequency: z.enum(["weekly", "biweekly", "monthly"]),
  recurrenceCount: z.number().int().min(1).max(52),
})

export const rescheduleSchema = z.object({
  startsAt: z.coerce.date(),
  primaryStaffId: z.string().optional(),
})

export const cancelSchema = z.object({
  reason: z.string().max(500).optional(),
})

export const appointmentListFiltersSchema = z.object({
  date: z.coerce.date().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  customerId: z.string().optional(),
  staffId: z.string().optional(),
  status: z
    .enum(["pending_deposit", "booked", "confirmed", "checked_in", "in_service", "processing", "service_complete", "checkout_pending", "checked_out", "closed", "cancelled", "no_show"])
    .optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(1000).default(500),
  viewMode: z.enum(["day", "week"]).optional(),
  weekStaffId: z.string().optional(),
})

export type BookAppointmentSchema = z.infer<typeof bookAppointmentSchema>
export type RescheduleSchema = z.infer<typeof rescheduleSchema>
export type CancelSchema = z.infer<typeof cancelSchema>
export type AppointmentListFiltersSchema = z.infer<typeof appointmentListFiltersSchema>

export const validateIntegritySchema = z.object({
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  primaryStaffId: z.string().optional(),
  resourceId: z.string().optional(),
  services: z.array(z.object({
    serviceId: z.string(),
    staffId: z.string()
  })),
  excludeAppointmentId: z.string().optional()
})

export const bookGroupSchema = z.object({
  name: z.string().optional(),
  primaryCustomerId: z.string().optional(),
  checkoutType: z.enum(["split", "combined"]).default("split"),
  appointments: z.array(bookAppointmentSchema).min(1, "At least one appointment is required"),
})
