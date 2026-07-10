"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"

import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { checkoutService } from "../services/checkout.service"
import type { CreateInvoiceInput, RecordPaymentInput } from "../repositories/checkout.repository"
import { serializeClient } from "@/lib/serialize"
import { revalidatePath } from "next/cache"

export async function calculateCheckoutIntelligenceAction(
  customerId: string | null, 
  cart: { id: string, name: string, type: "other" | "service" | "product" | "package" | "membership" | "gift_card", price: number, catalogPrice?: number, quantity: number, discount?: { type: "none" | "fixed" | "percentage", value: number } }[],
  manualDiscountType: "none" | "fixed" | "percentage" = "none",
  manualDiscountValue: number = 0
) {
  try {
    const session = await loadSession()
    const { serializeClient } = await import("@/lib/serialize")
    const result = await checkoutService.calculateCheckoutIntelligence(
      session.workspace.id, customerId, cart, manualDiscountType, manualDiscountValue
    )
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function createInvoiceAction(appointmentId: string | undefined, input: Omit<CreateInvoiceInput, "appointmentId">) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "checkout:invoice.create" })
    const result = await checkoutService.createInvoiceFromAppointment(
      session.workspace.id, appointmentId, input, session.user.id
    )
    revalidatePath("/calendar")
    revalidatePath("/today")
    revalidatePath("/sales")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getInvoiceAction(id: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await checkoutService.getInvoice(session.workspace.id, id)))
  } catch (e) { return fail(e) }
}

export async function getInvoiceByAppointmentAction(appointmentId: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await checkoutService.getInvoiceByAppointment(session.workspace.id, appointmentId)))
  } catch (e) { return fail(e) }
}

export async function finalizeInvoiceAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "checkout:invoice.finalize" })
    const result = await checkoutService.finalizeInvoice(session.workspace.id, id, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    revalidatePath("/sales")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function listInvoicesAction(filters: {
  dateRange?: { from: Date; to: Date }
  paymentMethod?: string
  status?: string
  page?: number
  pageSize?: number
}) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const { db } = await import("@/lib/db")
    
    const { dateRange, paymentMethod, status, page = 1, pageSize = 50 } = filters
    
    const where: any = { workspaceId }
    
    if (status && status !== "all") {
      where.status = status
    }
    
    if (dateRange) {
      where.createdAt = {
        gte: dateRange.from,
        lte: dateRange.to
      }
    }
    
    if (paymentMethod && paymentMethod !== "all") {
      where.payments = {
        some: {
          method: paymentMethod
        }
      }
    }
    
    const [invoices, total] = await Promise.all([
      db.invoice.findMany({
        where,
        include: {
          customer: {
            select: { fullName: true }
          },
          appointment: {
            select: { id: true }
          },
          payments: true
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      db.invoice.count({ where })
    ])
    
    return ok({ invoices, total, page, pageSize })
  } catch (e) { return fail(e) }
}

export async function recordPaymentAction(input: RecordPaymentInput) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "checkout:payment.record" })
    const result = await checkoutService.recordPayment(session.workspace.id, input, session.user.id)
    revalidatePath("/calendar")
    revalidatePath("/today")
    revalidatePath("/sales")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function simulatePeakHourCheckoutsAction(count: number = 100) {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const { db } = await import("@/lib/db")
    
    // Fetch base data to mock transactions
    const customers = await db.customer.findMany({ where: { workspaceId }, take: 10 })
    const services = await db.service.findMany({ where: { workspaceId }, take: 5 })
    const staff = await db.teamMember.findMany({ where: { workspaceId }, take: 5 })
    
    if (customers.length === 0 || services.length === 0 || staff.length === 0) {
      return fail(new Error("Not enough seeded data (customers, services, Team Member) to simulate checkouts."))
    }

    const start = Date.now()
    
    for (let i = 0; i < count; i++) {
      const c = customers[i % customers.length]
      const s = services[i % services.length]
      const st = staff[i % staff.length]
      
      const invoice = await checkoutService.createInvoiceFromAppointment(
        workspaceId,
        undefined,
        {
          customerId: c.id,
          items: [{
            itemType: "service",
            itemId: s.id,
            itemName: s.name,
            quantity: 1,
            unitPrice: Number(s.price),
            taxRate: 18,
            taxAmount: (Number(s.price) * 0.18),
            soldByStaffId: st.id
          }],
          discountType: "none",
          discountValue: 0,
          tipAmount: 0
        },
        session.user.id
      )
      
      await checkoutService.finalizeInvoice(workspaceId, invoice.id, session.user.id)
      
      await checkoutService.recordPayment(workspaceId, {
        invoiceId: invoice.id,
        amount: Number(invoice.totalAmount),
        method: i % 2 === 0 ? "card" : "cash"
      }, session.user.id)
    }

    const end = Date.now()
    return ok({ processed: count, timeMs: end - start })
  } catch (e) { return fail(e) }
}
export async function getCheckoutStateAction() {
  // Placeholder implementation; actual checkout state retrieval can be added later.
  return ok(null);
}
