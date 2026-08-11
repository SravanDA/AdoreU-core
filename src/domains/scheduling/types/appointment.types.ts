// AdoreU — Appointment Domain Types
// Source: Brain V3 §11 — Appointment lifecycle

import type {
  Appointment,
  AppointmentService as AppointmentServiceModel,
  AppointmentStatus,
  AppointmentType,
  Visit,
} from "@prisma/client"

export type { Appointment, AppointmentServiceModel, AppointmentStatus, AppointmentType, Visit }

export interface AppointmentServiceItem {
  serviceId: string
  staffId: string
  resourceId?: string
  durationMinutes?: number // override from StaffService if not provided
  price?: number           // override from Service if not provided
}

// Used when booking an appointment
export interface BookAppointmentInput {
  customerId?: string
  primaryStaffId: string
  resourceId?: string
  startsAt: Date
  type?: AppointmentType
  notes?: string
  services: AppointmentServiceItem[] // Min 1 service required (unless type='blocked')
  durationMinutes?: number           // Used for 'blocked' type where there are no services
  source?: string
  seriesId?: string
}

export interface RescheduleInput {
  startsAt: Date
  primaryStaffId?: string
}

export interface CancelInput {
  reason?: string
}

export interface AppointmentListFilters {
  date?: Date          // Filter by calendar date
  from?: Date
  to?: Date
  customerId?: string
  staffId?: string
  status?: AppointmentStatus
  page?: number
  pageSize?: number
  viewMode?: "day" | "week"
  weekStaffId?: string
}

// Full appointment with relations for calendar/detail view
export interface AppointmentDetail extends Appointment {
  customer: {
    id: string
    fullName: string
    phone: string
    email?: string | null
    isVip: boolean
    avatarUrl?: string | null
    relationshipHealth: string
    activeMemberships?: any[]
    totalVisits?: number
  }
  primaryStaff: {
    id: string
    fullName: string
    avatarUrl: string | null
  }
  appointmentServices: (AppointmentServiceModel & {
    service: { id: string; name: string }
    staff: { id: string; staffId: string; staff: { id: string; fullName: string } }[]
  })[]
  resource: { id: string; name: string } | null
  serviceNotes: { id: string; content: string; createdAt: Date; createdBy: string }[]
}

export interface BookGroupAppointmentInput {
  name?: string
  primaryCustomerId?: string
  checkoutType: "split" | "combined"
  appointments: BookAppointmentInput[]
}
