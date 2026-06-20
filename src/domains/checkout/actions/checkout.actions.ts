"use server"

import { loadSession } from "@/lib/session"
import { checkoutService } from "../services/checkout.service"
import { formatError } from "@/lib/errors"
import type { CreateInvoiceInput, RecordPaymentInput } from "../repositories/checkout.repository"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string }

function ok<T>(data: T): ActionResult<T> { return { success: true, data } }
function fail(error: unknown): ActionResult<never> {
  return { success: false, error: formatError(error).message }
}

export async function calculateCheckoutIntelligenceAction(
  customerId: string | null, 
  cart: { id: string, name: string, type: string, price: number, quantity: number }[],
  manualDiscountType: "none" | "fixed" | "percentage" = "none",
  manualDiscountValue: number = 0
) {
  try {
    const session = await loadSession()
    return ok(await checkoutService.calculateCheckoutIntelligence(
      session.workspace.id, customerId, cart, manualDiscountType, manualDiscountValue
    ))
  } catch (e) { return fail(e) }
}

export async function createInvoiceAction(appointmentId: string | undefined, input: Omit<CreateInvoiceInput, "appointmentId">) {
  try {
    const session = await loadSession()
    return ok(await checkoutService.createInvoiceFromAppointment(
      session.workspace.id, appointmentId, input, session.user.id
    ))
  } catch (e) { return fail(e) }
}

export async function getInvoiceAction(id: string) {
  try {
    const session = await loadSession()
    return ok(await checkoutService.getInvoice(session.workspace.id, id))
  } catch (e) { return fail(e) }
}

export async function getInvoiceByAppointmentAction(appointmentId: string) {
  try {
    const session = await loadSession()
    return ok(await checkoutService.getInvoiceByAppointment(session.workspace.id, appointmentId))
  } catch (e) { return fail(e) }
}

export async function finalizeInvoiceAction(id: string) {
  try {
    const session = await loadSession()
    return ok(await checkoutService.finalizeInvoice(session.workspace.id, id, session.user.id))
  } catch (e) { return fail(e) }
}

export async function recordPaymentAction(input: RecordPaymentInput) {
  try {
    const session = await loadSession()
    return ok(await checkoutService.recordPayment(session.workspace.id, input, session.user.id))
  } catch (e) { return fail(e) }
}
