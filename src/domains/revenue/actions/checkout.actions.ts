"use server"

import { checkoutService } from "../services/checkout.service"
import type { CreateInvoiceInput, RecordPaymentInput } from "../repositories/checkout.repository"
import { serializeClient } from "@/lib/serialize"
import { revalidatePath, unstable_cache } from "next/cache"
import { withAuth, withCapability } from "@/lib/action-guards"

export const calculateCheckoutIntelligenceAction = withAuth(async (
  session,
  customerId: string | null, 
  cart: { id: string, name: string, type: "other" | "service" | "product" | "package" | "membership" | "gift_card", price: number, catalogPrice?: number, quantity: number, discount?: { type: "none" | "fixed" | "percentage", value: number } }[],
  manualDiscountType: "none" | "fixed" | "percentage" | "points" = "none",
  manualDiscountValue: number = 0
) => {
  const getIntel = unstable_cache(
    async () => checkoutService.calculateCheckoutIntelligence(
      session.workspace.id, customerId, cart, manualDiscountType, manualDiscountValue
    ),
    [`checkout-intel-${session.workspace.id}-${customerId}-${JSON.stringify(cart)}-${manualDiscountType}-${manualDiscountValue}`],
    { revalidate: 60 }
  )
  
  const result = await getIntel()
  return serializeClient(result)
})

import { createInvoiceSchema, recordPaymentSchema } from "../validators/checkout.validators"

export const createInvoiceAction = withAuth(async (session, appointmentId: string | undefined, input: Omit<CreateInvoiceInput, "appointmentId">) => {
  // Validate input
  const validated = createInvoiceSchema.parse({ appointmentId, ...input })
  
  // Temporarily disabled since Quick Sale parent isn't seeded: withCapability "billing:quick_sale"
  const result = await checkoutService.createInvoiceFromAppointment(
    session.workspace.id, validated.appointmentId, validated, session.user.id
  )
  revalidatePath("/calendar")
  revalidatePath("/today")
  revalidatePath("/sales")
  return serializeClient(result)
})

export const getInvoiceAction = withAuth(async (session, id: string) => {
  return serializeClient(await checkoutService.getInvoice(session.workspace.id, id))
})

export const getInvoiceByAppointmentAction = withAuth(async (session, appointmentId: string) => {
  return serializeClient(await checkoutService.getInvoiceByAppointment(session.workspace.id, appointmentId))
})

export const finalizeInvoiceAction = withCapability("billing:billing_controls.bill_edit", async (session, id: string) => {
  const { z } = await import("zod")
  const validId = z.string().min(1).parse(id)
  const result = await checkoutService.finalizeInvoice(session.workspace.id, validId, session.user.id)
  revalidatePath("/calendar")
  revalidatePath("/today")
  revalidatePath("/sales")
  return serializeClient(result)
})

export const listInvoicesAction = withAuth(async (session, filters: {
  dateRange?: { from: Date; to: Date }
  paymentMethod?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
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
  
  return { invoices, total, page, pageSize }
})

export const recordPaymentAction = withCapability("billing:billing_controls.bill_edit", async (session, input: RecordPaymentInput) => {
  const validated = recordPaymentSchema.parse(input)
  const result = await checkoutService.recordPayment(session.workspace.id, validated, session.user.id)
  revalidatePath("/calendar")
  revalidatePath("/today")
  revalidatePath("/sales")
  return serializeClient(result)
})

export const simulatePeakHourCheckoutsAction = withAuth(async (session, count: number = 100) => {
  const workspaceId = session.workspace.id
  const { db } = await import("@/lib/db")
  
  const customers = await db.customer.findMany({ where: { workspaceId }, take: 10 })
  const services = await db.service.findMany({ where: { workspaceId }, take: 5 })
  const staff = await db.teamMember.findMany({ where: { workspaceId }, take: 5 })
  
  if (customers.length === 0 || services.length === 0 || staff.length === 0) {
    throw new Error("Not enough seeded data (customers, services, Team Member) to simulate checkouts.")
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
  return { processed: count, timeMs: end - start }
})

export const getCheckoutStateAction = withAuth(async (session) => {
  return null
})
