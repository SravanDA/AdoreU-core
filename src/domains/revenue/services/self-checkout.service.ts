import { db } from "@/lib/db"
import { checkoutService } from "@/domains/revenue/services/checkout.service"

/**
 * Service to handle Self Checkout tokens and logic.
 * For this prototype, we use base64url encoded invoice IDs as the token.
 */
export class SelfCheckoutService {
  
  static generateToken(invoiceId: string): string {
    return Buffer.from(invoiceId).toString("base64url")
  }

  static decodeToken(token: string): string {
    return Buffer.from(token, "base64url").toString("utf-8")
  }

  static async getInvoiceFromToken(token: string) {
    try {
      const invoiceId = this.decodeToken(token)
      
      const invoice = await db.invoice.findUnique({
        where: { id: invoiceId },
        include: {
          customer: true,
          items: true,
          payments: true,
          appointment: {
            include: {
              primaryStaff: true
            }
          },
          workspace: true
        }
      })

      if (!invoice) return null

      return invoice
    } catch (error) {
      console.error("Failed to decode checkout token:", error)
      return null
    }
  }

  static async processPayment(token: string, payload: { method: "upi" | "card", tipAmount: number, amount: number }) {
    const invoiceId = this.decodeToken(token)
    
    const invoice = await db.invoice.findUnique({
      where: { id: invoiceId },
      include: { appointment: true, workspace: true }
    })

    if (!invoice) throw new Error("Invoice not found")

    // Record the payment
    const result = await checkoutService.recordPayment(invoice.workspaceId, {
      invoiceId,
        method: (["membership", "gift_card", "custom"].includes(payload.method) ? "other" : payload.method) as "cash" | "card" | "upi" | "wallet" | "bank_transfer" | "other",
      amount: payload.amount,
      referenceId: `sc_${Math.random().toString(36).substring(7)}`,
    }, "system")

    return result
  }
}
