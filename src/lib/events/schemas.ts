import { z } from "zod"

export const AppointmentBookedSchema = z.object({
  customerId: z.string().nullable(),
  startsAt: z.coerce.date(),
  type: z.enum(["scheduled", "walk_in", "blocked", "recovery", "waitlist"]),
})

export const AppointmentUpdatedSchema = z.object({
  customerId: z.string().nullable(),
})

export const AppointmentCancelledSchema = z.object({
  reason: z.string().optional(),
})

export const AppointmentRescheduledSchema = z.object({
  newStartsAt: z.coerce.date(),
})

export const AppointmentConfirmedSchema = z.object({
  depositPaid: z.number().optional(),
  paymentId: z.string().optional(),
})

export const CustomerCheckedInSchema = z.object({
  appointmentId: z.string(),
})

export const VisitCreatedSchema = z.object({
  customerId: z.string(),
  totalAmount: z.number().nullable().optional(),
})

// Communication Events
export const CommunicationSentSchema = z.object({
  channel: z.string(),
  templateName: z.string(),
  customerId: z.string(),
})

// Guest Lifecycle Events
export const GuestReturnedSchema = z.object({
  customerId: z.string(),
  daysSinceLastVisit: z.number(),
})

export const WaitlistMatchedSchema = z.object({
  waitlistEntryId: z.string(),
  appointmentId: z.string(),
  serviceId: z.string(),
})

export const RecoveryInitiatedSchema = z.object({
  customerId: z.string(),
  strategy: z.string(),
})

// We map EventTypes values to schemas. For now we put a few explicit ones
// and others can be added as needed. Unmapped ones will fall back to warning.
export const EventSchemaMap = {
  "appointment.booked": AppointmentBookedSchema,
  "appointment.updated": AppointmentUpdatedSchema,
  "appointment.cancelled": AppointmentCancelledSchema,
  "appointment.rescheduled": AppointmentRescheduledSchema,
  "appointment.confirmed": AppointmentConfirmedSchema,
  "customer.checked_in": CustomerCheckedInSchema,
  "visit.created": VisitCreatedSchema,
  "communication.sent": CommunicationSentSchema,
  "guest.returned": GuestReturnedSchema,
  "waitlist.matched": WaitlistMatchedSchema,
  "recovery.initiated": RecoveryInitiatedSchema,
} as const
