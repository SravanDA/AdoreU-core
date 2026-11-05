import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest'
import { checkoutService } from '../services/checkout.service'
// import { clearWorkspaceData } from '@/test/db-setup'
import { db } from '@/lib/db'
import { eventBus } from '@/lib/events'

const runDbTests = process.env.RUN_DB_TESTS === 'true'
const describeDb = runDbTests ? describe : describe.skip

describeDb('Financial Kernel Integration [Integration: requires live database]', () => {
  let workspaceId: string
  let invoiceId: string

  beforeAll(async () => {
    // 1. Create Workspace
    const ws = await db.workspace.create({
      data: {
        name: 'Finance Test Workspace',
        slug: `finance-test-${Date.now()}`,
        type: 'salon',
        status: 'active'
      }
    })
    workspaceId = ws.id

    // 2. Create an Invoice
    const customer = await db.customer.create({
      data: {
        workspaceId,
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '+15551234567'
      }
    })

    const invoice = await db.invoice.create({
      data: {
        workspaceId,
        customerId: customer.id,
        invoiceNumber: `INV-${Date.now()}`,
        status: 'draft',
        subtotal: 100,
        taxAmount: 0,
        totalAmount: 100,
        balanceDue: 100,
        amountPaid: 0,
      }
    })
    invoiceId = invoice.id
  })

  afterAll(async () => {
    // await clearWorkspaceData(workspaceId)
  })

  it('processes payment and marks invoice as paid if balance is zero', async () => {
    // Spy on eventBus to verify emissions without breaking real DB logic
    const emitSpy = vi.spyOn(eventBus, 'emit')

    // Record $100 payment
    const payment = await checkoutService.recordPayment(workspaceId, {
      invoiceId,
      amount: 100,
      method: 'card'
    }, 'test-user')

    expect(payment).toBeDefined()
    expect(payment.amount.toNumber()).toBe(100)

    // Verify invoice status in DB
    const updatedInvoice = await db.invoice.findUnique({ where: { id: invoiceId } })
    expect(updatedInvoice?.status).toBe('paid')
    expect(updatedInvoice?.balanceDue.toNumber()).toBe(0)
    expect(updatedInvoice?.amountPaid.toNumber()).toBe(100)

    // Verify event bus emit
    expect(emitSpy).toHaveBeenCalledWith('payment.received', expect.objectContaining({
      payload: expect.objectContaining({
        invoiceId,
        amount: 100
      })
    }))
  })
})
