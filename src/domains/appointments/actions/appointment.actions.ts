"use server"

import { loadSession } from "@/lib/session"
import { appointmentService } from "../services/appointment.service"
import { formatError } from "@/lib/errors"
import { z } from "zod"
import {
  bookAppointmentSchema,
  rescheduleSchema,
  cancelSchema,
  appointmentListFiltersSchema,
  validateIntegritySchema,
} from "../validators/appointment.validators"
import { schedulingIntegrityService } from "../services/scheduling-integrity.service"
import type { AppointmentListFilters } from "../types/appointment.types"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

function ok<T>(data: T): ActionResult<T> { return { success: true, data } }
function fail(error: unknown): ActionResult<never> {
  const f = formatError(error)
  return { success: false, error: f.message, fields: f.fields }
}

export async function listAppointmentsAction(filters: AppointmentListFilters = {}) {
  try {
    const session = await loadSession()
    const parsed = appointmentListFiltersSchema.parse(filters)
    const result = await appointmentService.listAppointments(session.workspace.id, parsed)
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) { return fail(e) }
}

export async function getAppointmentAction(id: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.getAppointment(session.workspace.id, id)
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) { return fail(e) }
}

export async function bookAppointmentAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = bookAppointmentSchema.parse(input)
    const result = await appointmentService.book(session.workspace.id, parsed, session.user.id, parsed.overrideConflict)
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) { return fail(e) }
}

export async function confirmAppointmentAction(id: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.confirm(session.workspace.id, id, session.user.id)
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) { return fail(e) }
}

export async function checkInAppointmentAction(id: string) {
  try {
    const session = await loadSession()
    const result = await appointmentService.checkIn(session.workspace.id, id, session.user.id)
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) { return fail(e) }
}

export async function addServiceNoteAction(id: string, content: string) {
  try {
    const session = await loadSession()
    return ok(await appointmentService.addServiceNote(session.workspace.id, id, content, session.user.id))
  } catch (e) { return fail(e) }
}

export async function startServiceAction(id: string) {
  try {
    const session = await loadSession()
    return ok(await appointmentService.startService(session.workspace.id, id, session.user.id))
  } catch (e) { return fail(e) }
}

export async function completeAppointmentAction(id: string) {
  try {
    const session = await loadSession()
    return ok(await appointmentService.complete(session.workspace.id, id, session.user.id))
  } catch (e) { return fail(e) }
}

export async function cancelAppointmentAction(id: string, input: unknown = {}) {
  try {
    const session = await loadSession()
    const parsed = cancelSchema.parse(input)
    return ok(await appointmentService.cancel(session.workspace.id, id, parsed, session.user.id))
  } catch (e) { return fail(e) }
}

export async function noShowAppointmentAction(id: string) {
  try {
    const session = await loadSession()
    return ok(await appointmentService.markNoShow(session.workspace.id, id, session.user.id))
  } catch (e) { return fail(e) }
}

export async function rescheduleAppointmentAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = rescheduleSchema.parse(input)
    return ok(await appointmentService.reschedule(session.workspace.id, id, parsed, session.user.id))
  } catch (e) { return fail(e) }
}

const updateAppointmentSchema = z.object({
  startsAt: z.coerce.date().optional(),
  endsAt: z.coerce.date().optional(),
  estimatedDurationMinutes: z.number().min(15).optional(),
  primaryStaffId: z.string().optional(),
  notes: z.string().optional(),
  overrideConflict: z.boolean().optional().default(false),
})

export async function updateAppointmentAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = updateAppointmentSchema.parse(input)
    return ok(await appointmentService.updateAppointment(session.workspace.id, id, parsed, session.user.id, parsed.overrideConflict))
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
    return ok(await appointmentService.updateAppointmentServices(session.workspace.id, id, parsed, overrideConflict, session.user.id))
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
      services: parsed.services,
      excludeAppointmentId: parsed.excludeAppointmentId,
    })
    return ok(result)
  } catch (e) { return fail(e) }
}
