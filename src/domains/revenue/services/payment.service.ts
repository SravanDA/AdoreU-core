import { db } from "@/lib/db"
import { PaymentMethod, PaymentStatus, LedgerAccount, Prisma } from "@prisma/client"
import { EventTypes, publishEvent } from "@/lib/events"
import { ledgerService, JournalEntryInput } from "./ledger.service"
import { invoiceService } from "./invoice.service"

export type CreatePaymentInput = {
  invoiceId: string
  amount: number
  method: PaymentMethod
  referenceId?: string
  /** Optional idempotency key. If omitted, a deterministic key is derived from invoiceId+amount+method. */
  idempotencyKey?: string
}

export const paymentService = {
  async receivePayment(workspaceId: string, input: CreatePaymentInput, performedBy: string) {
    return await db.$transaction(async (tx) => {
      // 1. Fetch Invoice
      const invoice = await tx.invoice.findUnique({ where: { id: input.invoiceId } })
      if (!invoice) throw new Error("Invoice not found")
      if (invoice.workspaceId !== workspaceId) throw new Error("Unauthorized")

      // 2. Validate Fortress State
      if (invoice.status !== "locked") {
        throw new Error(`Cannot accept payment. Invoice is ${invoice.status}. It must be locked.`)
      }

      // 3. Validate Amount (Prevent Overpayment)
      if (input.amount > Number(invoice.balanceDue)) {
        throw new Error(`Payment amount (${input.amount}) exceeds balance due (${invoice.balanceDue})`)
      }

      // 3a. Idempotency guard — prevent duplicate payments on network retry
      // Uses referenceId as the idempotency carrier (Payment schema has no dedicated idempotencyKey field)
      const idempotencyKey = input.idempotencyKey ?? `pay_${input.invoiceId}_${input.amount}_${input.method}`
      const existingPayment = await tx.payment.findFirst({
        where: { workspaceId, referenceId: idempotencyKey }
      })
      if (existingPayment) {
        return existingPayment // Silent success — already processed
      }

      // 4. Create Payment
      const payment = await tx.payment.create({
        data: {
          workspaceId,
          invoiceId: input.invoiceId,
          amount: input.amount,
          method: input.method,
          status: PaymentStatus.completed,
          // Use referenceId as the idempotency carrier when no explicit referenceId is provided
          referenceId: input.referenceId ?? idempotencyKey,
          recordedBy: performedBy,
        }
      })

      // 5. Update Invoice Balances
      const newAmountPaid = Number(invoice.amountPaid) + input.amount
      const newBalanceDue = Number(invoice.totalAmount) - newAmountPaid

      await tx.invoice.update({
        where: { id: input.invoiceId },
        data: {
          amountPaid: newAmountPaid,
          balanceDue: newBalanceDue
        }
      })

      // 6. Post Double-Entry Journal
      // Debit Cash/Card, Credit Accounts Receivable (or Revenue if recognized immediately)
      // For simplicity in pilot, we credit Revenue directly here if it's a service. 
      // In a fully split scenario, Invoice creation Debits AR and Credits Revenue, and Payment Debits Cash and Credits AR.
      // Let's assume Invoice creation did not post a journal, so Payment recognizes revenue.
      const accountAsset = input.method === "cash" ? LedgerAccount.CASH : LedgerAccount.CARD_CLEARING;

      await ledgerService.postJournalEntry(workspaceId, {
        date: new Date(),
        description: `Payment Received for Invoice ${invoice.invoiceNumber}`,
        referenceId: payment.id,
        referenceType: "payment",
        lines: [
          { accountId: accountAsset, isDebit: true, amount: input.amount },
          { accountId: LedgerAccount.REVENUE_SERVICE, isDebit: false, amount: input.amount } // Simplified
        ]
      }, performedBy, tx)

      // 7. Auto-finalize invoice if fully paid
      if (newBalanceDue === 0) {
        await invoiceService.markAsPaid(workspaceId, input.invoiceId, performedBy, tx)
      }

      // Domain Event
      // Fired sequentially here inside the transaction scope. If transaction fails, this shouldn't commit.
      // Ideally handled via transactional outbox
      await publishEvent({
        type: EventTypes.PAYMENT_RECEIVED,
        workspaceId,
        entityType: "payment",
        entityId: payment.id,
        performedBy,
        payload: { amount: input.amount, method: input.method }
      })

      return payment
    })
  }
}
