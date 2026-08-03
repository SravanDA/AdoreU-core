"use server"

import { serializeClient } from "@/lib/serialize"


import { ActionResult, ok, fail } from "@/lib/action-result"
import { requireCapability, requireScope } from "@/lib/capability"
import { unstable_cache, revalidatePath } from "next/cache"
import { startOfDay } from "date-fns"

import { loadSession } from "@/lib/session"
import { appointmentService } from "../services/appointment.service"
import { conflictService } from "../services/conflict.service"
import { z } from "zod"
import {
  bookAppointmentSchema,
  bookSeriesSchema,
  rescheduleSchema,
  cancelSchema,
  appointmentListFiltersSchema,
  validateIntegritySchema,
} from "../validators/appointment.validators"
import { schedulingIntegrityService } from "../services/scheduling-integrity.service"
import { scheduleEngine } from "@/domains/scheduling/services/calendar-engine.service"
import { resourceAvailabilityService } from "../services/resource-availability.service"
import { db } from "@/lib/db"
import { teamRepository } from "@/domains/team/repositories/team.repository"
import { appointmentSeriesService, type SeriesFrequency } from "../services/appointment-series.service"
import type { AppointmentListFilters } from "../types/appointment.types"

export async function getSchedulePageDataAction(filters: AppointmentListFilters = {}) {
  try {
    const session = await loadSession()
    const parsed = appointmentListFiltersSchema.parse(filters)

    const resolution = await requireCapability({
      workspaceId: session.workspace.id,
      userId: session.user.id,
      capabilityCode: "scheduling:appointment.view"
    })

    if (resolution.scope === "own") {
      parsed.staffId = session.membership.staffId || session.user.id
    }

    const [appointmentsResult, teamResult, resourcesResult] = await Promise.all([
      appointmentService.listAppointmentsLite(session.workspace.id, parsed),
      teamRepository.list(session.workspace.id, { status: "active" }),
      resourceAvailabilityService.listResources(session.workspace.id)
    ])
    const staffIntelMap = {}
    
    // Server-Side Fast Overlap Math Engine (V6 Stabilization)
    let finalItems = appointmentsResult || []
    
    // Fallback: If status filtering is not strictly matched by DB
    if (parsed.status) {
      finalItems = finalItems.filter(a => a.status === parsed.status)
    }

    const withMetrics = scheduleEngine.computeVisualLayout(finalItems, "day")
    
    const staff = teamResult.filter(s => s.roleLegacy === "professional" || s.roleLegacy === "owner")

    return ok(serializeClient({
      appointments: withMetrics,
      staff: staff,
      resources: resourcesResult,
      staffIntelMap: staffIntelMap
    }))
  } catch (e) {
    return fail(e)
  }
}

import { availabilityEngine } from "../services/availability.service"

export async function getAvailableSlotsAction(date: Date, durationMinutes: number) {
  try {
    const session = await loadSession()
    
    const formattedDate = startOfDay(date).toISOString().split('T')[0]
    const cacheKey = `availability-${session.workspace.id}-${formattedDate}-${durationMinutes}`
    
    const slots = await unstable_cache(
      async () => availabilityEngine.getAvailableSlots(session.workspace.id, date, durationMinutes),
      [cacheKey],
      { tags: ["calendar"], revalidate: 60 }
    )()
    
    return ok(slots.map(s => ({ ...s, time: s.time.toISOString() })))
  } catch (e) {
    return fail(e)
  }
}


export async function listAppointmentsAction(filters: AppointmentListFilters = {}) {
  try {
    const session = await loadSession()
    const parsed = appointmentListFiltersSchema.parse(filters)
    
    const resolution = await requireCapability({
      workspaceId: session.workspace.id,
      userId: session.user.id,
      capabilityCode: "scheduling:appointment.view"
    })

    if (resolution.scope === "own") {
      parsed.staffId = session.membership.staffId || session.user.id
    }

    const result = await appointmentService.listAppointments(session.workspace.id, parsed)
    
    // Server-Side Fast Overlap Math Engine (V6 Stabilization)
    let finalItems = result
    if (parsed.viewMode) {
      finalItems = scheduleEngine.computeVisualLayout(result, parsed.viewMode, parsed.weekStaffId)
    }
    
    return ok(serializeClient(finalItems))
  } catch (e) { return fail(e) }
}

export async function getScheduleConflictsAction(date: Date) {
  try {
    const session = await loadSession()
    const result = await conflictService.getDailyConflicts(session.workspace.id, date)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getAppointmentAction(id: string) {
  try {
    const session = await loadSession()
    
    const resolution = await requireCapability({
      workspaceId: session.workspace.id,
      userId: session.user.id,
      capabilityCode: "scheduling:appointment.view"
    })

    const result = await appointmentService.getAppointment(session.workspace.id, id)
    
    // Check if user is allowed to view this appointment if scoped to "own"
    requireScope(resolution, result.primaryStaffId, session.membership.staffId || session.user.id)

    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}



export async function bookAppointmentAction(input: unknown, expressCheckout: boolean = false) {
  try {
    const session = await loadSession()
    const parsed = bookAppointmentSchema.parse(input)
    const result = await appointmentService.book(session.workspace.id, parsed, session.user.id, parsed.overrideConflict)
    
    if (expressCheckout) {
      await appointmentService.updateStatus(session.workspace.id, result.id, "service_complete", session.user.id)
      result.status = "service_complete"
    }

    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function confirmAppointmentAction(id: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.confirm(session.workspace.id, id, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function checkInAppointmentAction(id: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.checkIn(session.workspace.id, id, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function addServiceNoteAction(id: string, content: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.addServiceNote(session.workspace.id, id, content, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function startServiceAction(id: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.startService(session.workspace.id, id, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function updateAppointmentStatusAction(id: string, status: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.updateStatus(session.workspace.id, id, status, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function completeAppointmentAction(id: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.completeService(session.workspace.id, id, session.user.id)
    await appointmentService.markPaid(session.workspace.id, id, session.user.id)

    const appt = result.appointment as { customerId?: string } | undefined
    if (appt?.customerId) {
      // Create visit context
      const { healthService } = await import("@/domains/guest/services/health.service")
      const totalAmount = Number((result.visit as { totalAmount?: string | number })?.totalAmount || 0)
      await healthService.processFinalizedInvoice(session.workspace.id, appt.customerId, totalAmount)
    }

    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient({ ...result, status: "completed" }))
  } catch (e) { return fail(e) }
}

export async function markAppointmentPaidAction(id: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.markPaid(session.workspace.id, id, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function cancelAppointmentAction(id: string, input: unknown = {}) {
  try {
    const session = await loadSession()
    const parsed = cancelSchema.parse(input)
    const result = await appointmentService.cancel(session.workspace.id, id, parsed, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function noShowAppointmentAction(id: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.markNoShow(session.workspace.id, id, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function rescheduleAppointmentAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = rescheduleSchema.parse(input)
    const result = await appointmentService.reschedule(session.workspace.id, id, parsed, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

const updateAppointmentSchema = z.object({
  startsAt: z.coerce.date().optional(),
  endsAt: z.coerce.date().optional(),
  estimatedDurationMinutes: z.number().min(15).optional(),
  primaryStaffId: z.string().optional(),
  resourceId: z.string().nullable().optional(),
  notes: z.string().optional(),
  overrideConflict: z.boolean().optional().default(false),
})

export async function updateAppointmentAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    const { overrideConflict, ...parsed } = updateAppointmentSchema.parse(input)
    const result = await appointmentService.updateAppointment(session.workspace.id, id, parsed, session.user.id, overrideConflict)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

const updateServicesSchema = z.array(z.object({
  serviceId: z.string(),
  durationMinutes: z.number(),
  price: z.any(),
  staffId: z.string(),
  sortOrder: z.number(),
}))

export async function updateAppointmentServicesAction(id: string, servicesInput: unknown, overrideConflict: boolean = false) {
  try {
    const session = await loadSession()
    const parsed = updateServicesSchema.parse(servicesInput)
    const result = await appointmentService.updateAppointmentServices(session.workspace.id, id, parsed, overrideConflict, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function validateAppointmentChangesAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = validateIntegritySchema.parse(input)
    const result = await schedulingIntegrityService.validateChanges({
      workspaceId: session.workspace.id,
      startsAt: parsed.startsAt,
      endsAt: parsed.endsAt,
      primaryStaffId: parsed.primaryStaffId,
      resourceId: parsed.resourceId,
      services: parsed.services,
      excludeAppointmentId: parsed.excludeAppointmentId,
    })
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function seedSaturdayRushAction() {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("This action is disabled in production.");
    }
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "system:seed_data" })
    const { db } = await import("@/lib/db")
    
    // Get some required entities to book with
    const customers = await db.customer.findMany({ where: { workspaceId: session.workspace.id }, take: 50 })
    const staff = await db.teamMember.findMany({ where: { workspaceId: session.workspace.id }, take: 10 })
    const services = await db.service.findMany({ where: { workspaceId: session.workspace.id }, take: 10 })
    
    if (customers.length === 0 || staff.length === 0 || services.length === 0) {
      throw new Error("Missing customers, Team Member, or services to seed.")
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    // Seed 250 appointments
    const promises = []
    for (let i = 0; i < 250; i++) {
      const c = customers[Math.floor(Math.random() * customers.length)]
      const s = staff[Math.floor(Math.random() * staff.length)]
      const svc = services[Math.floor(Math.random() * services.length)]
      
      const hour = 9 + Math.floor(Math.random() * 10) // 9 AM to 7 PM
      const min = Math.random() > 0.5 ? 0 : 30
      const startsAt = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hour, min)
      
      promises.push(
        appointmentService.book(
          session.workspace.id,
          {
            customerId: c.id,
            startsAt,
            primaryStaffId: s.id,
            services: [{ serviceId: svc.id, durationMinutes: 30, price: 50, staffId: s.id }],
            type: "scheduled"
          },
          session.user.id,
          true // override conflict
        )
      )
    }
    
    // Run in chunks to not overwhelm Prisma pool
    for (let i = 0; i < promises.length; i += 10) {
      await Promise.all(promises.slice(i, i + 10))
    }

    return ok({ count: 250 })
  } catch (e) { return fail(e) }
}

export async function clearAllAppointmentsAction() {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("This destructive action is disabled in production.");
    }
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "system:wipe_data" })
    const { db } = await import("@/lib/db")
    
    // First delete junction tables
    await db.appointmentServiceStaff.deleteMany({
      where: {
        appointmentService: {
          appointment: { workspaceId: session.workspace.id }
        }
      }
    })
    
    await db.appointmentService.deleteMany({
      where: {
        appointment: { workspaceId: session.workspace.id }
      }
    })
    
    // Attempt deleteMany, but catch and log if it fails due to other relations
    try {
      await db.appointment.deleteMany({ where: { workspaceId: session.workspace.id } })
    } catch (err) {
      console.warn("Could not delete some appointments using prisma.deleteMany, attempting raw SQL CASCADE...")
      // Using CASCADE to forcefully clear dependencies
      await db.$executeRawUnsafe(`DELETE FROM appointments WHERE workspace_id = $1 CASCADE`, session.workspace.id)
    }

    return ok({ success: true })
  } catch (e) {
    console.error("Failed to clear appointments:", e)
    return fail(e) 
  }
}

export async function bookSeriesAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = bookSeriesSchema.parse(input)
    const { frequency, recurrenceCount, ...baseInput } = parsed
    const result = await appointmentSeriesService.createSeries(
      session.workspace.id,
      baseInput,
      frequency as SeriesFrequency,
      recurrenceCount,
      session.user.id,
      baseInput.overrideConflict
    )
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function bookGroupAppointmentAction(input: unknown) {
  try {
    const session = await loadSession()
    const { bookGroupSchema } = await import("../validators/appointment.validators")
    const parsed = bookGroupSchema.parse(input)
    
    // Defer to the appointment service for transactionality
    // Since we don't have it in the service yet, I'll inline the transaction here or call the service.
    // Wait, the appointmentService handles all the side effects (metrics, integrations, etc).
    // Let's implement this inside `appointment.service.ts` to keep business logic centralized.
    
    // I will call `appointmentService.bookGroup(session.workspace.id, parsed, session.user.id)`
    
    const result = await appointmentService.bookGroup(session.workspace.id, parsed, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    return ok(serializeClient(result))
  } catch (e) { 
    return fail(e) 
  }
}
