"use server"

import { SelfCheckoutService } from "../services/self-checkout.service"

export async function getSelfCheckoutDetailsAction(token: string) {
  try {
    const data = await SelfCheckoutService.getInvoiceFromToken(token)
    if (!data) {
      return { success: false, error: "Invalid or expired link" }
    }
    
    // We only send safe data to the client
    const safeData = {
      id: data.id,
      invoiceNumber: data.invoiceNumber,
      status: data.status,
      subtotal: Number(data.subtotal),
      taxTotal: Number(data.taxAmount),
      total: Number(data.totalAmount),
      customer: data.customer ? {
        id: data.customer.id,
        fullName: data.customer.fullName,
      } : null,
      staff: data.appointment?.primaryStaff ? {
        fullName: data.appointment.primaryStaff.fullName,
        avatarUrl: data.appointment.primaryStaff.avatarUrl
      } : null,
      items: data.items.map(i => ({
        name: i.itemName,
        quantity: i.quantity,
        totalPrice: Number(i.totalPrice)
      })),
      workspace: data.workspace ? {
        name: data.workspace.name,
      } : null
    }

    return { success: true, data: safeData }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function processSelfCheckoutAction(token: string, payload: { method: "upi" | "card", tipAmount: number, amount: number }) {
  try {
    const result = await SelfCheckoutService.processPayment(token, payload)
    return { success: true, data: result }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function generateSelfCheckoutLinkAction(invoiceId: string) {
  try {
    const token = SelfCheckoutService.generateToken(invoiceId)
    const link = `/checkout/${token}`
    return { success: true, data: { link, token } }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
