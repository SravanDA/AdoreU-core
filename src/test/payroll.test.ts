import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { db } from "@/lib/db"
import { checkoutService } from "@/domains/revenue/services/checkout.service"
import { createPayRunAction, markPayRunPaidAction } from "@/domains/team/actions/payroll.actions"
import { randomUUID } from "crypto"

// Need to mock loadSession in payroll.actions.ts for tests
import * as sessionModule from "@/lib/session"
import { vi } from "vitest"

describe("Payroll & Commission Engine Audit", () => {
  let workspaceId: string
  let staffId: string
  let customerId: string
  let serviceId: string
  let periodStart: string
  let periodEnd: string

  beforeAll(async () => {
    // 1. Setup Workspace
    const workspace = await db.workspace.create({
      data: {
        name: "Payroll Test Salon",
        slug: `payroll-test-${Date.now()}`,
        type: "salon",
        status: "active",
      }
    })
    workspaceId = workspace.id

    // 2. Setup Staff
    const staff = await db.teamMember.create({
      data: {
        workspaceId,
        fullName: "Money Maker",
        email: `money-${Date.now()}@adoreu.local`,
        role: "professional",
        status: "active",
        employmentType: "FULL_TIME"
      }
    })
    staffId = staff.id

    // 3. Setup Customer
    const customer = await db.customer.create({
      data: {
        workspaceId,
        fullName: "Rich Client",
        phone: "5550000000"
      }
    })
    customerId = customer.id

    // 4. Setup Service
    const service = await db.service.create({
      data: {
        workspaceId,
        name: "Gold Facial",
        price: 100,
        durationMinutes: 60,
      }
    })
    serviceId = service.id

    // 5. Setup Commission Rule
    await db.staffCommissionRule.create({
      data: {
        workspaceId,
        staffId,
        commissionType: "percentage",
        rate: 50, // 50% commission
        effectiveFrom: new Date("2020-01-01"),
      }
    })

    // Setup date range for payroll
    const now = new Date()
    periodStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString()
    
    // Mock authentication for the server actions
    vi.spyOn(sessionModule, "loadSession").mockResolvedValue({
      user: { id: "test-user-id" },
      workspace: { id: workspaceId, name: workspace.name, slug: workspace.slug }
    } as any)
  })

  afterAll(async () => {
    vi.restoreAllMocks()
    if (workspaceId) {
      await db.payRun.deleteMany({ where: { workspaceId } })
      await db.commissionLedger.deleteMany({ where: { workspaceId } })
      await db.invoice.deleteMany({ where: { workspaceId } })
      await db.staffCommissionRule.deleteMany({ where: { workspaceId } })
      await db.service.deleteMany({ where: { workspaceId } })
      await db.customer.deleteMany({ where: { workspaceId } })
      await db.teamMember.deleteMany({ where: { workspaceId } })
      await db.workspace.delete({ where: { id: workspaceId } })
    }
  })

  let invoiceId: string

  it("should create draft commissions when an invoice is created (not finalized)", async () => {
    const result = await checkoutService.createInvoiceFromAppointment(
      workspaceId,
      undefined,
      {
        customerId,
        totalAmount: 100,
        items: [{
          itemId: serviceId,
          itemType: "service",
          name: "Gold Facial",
          itemName: "Gold Facial",
          quantity: 1,
          unitPrice: 100,
          totalPrice: 100,
          soldByStaffId: staffId
        }]
      }
    )

    invoiceId = result.id

    const commissions = await db.commissionLedger.findMany({
      where: { workspaceId, invoiceId }
    })

    expect(commissions.length).toBe(1)
    expect(commissions[0].amount.toNumber()).toBe(50) // 50% of 100
    expect(commissions[0].status).toBe("draft") // Must be draft!
  })

  it("should exclude draft commissions from PayRuns (prevent draft leaks)", async () => {
    const result = await createPayRunAction({ periodStart, periodEnd })
    expect(result.success).toBe(true)
    
    // The staff member should NOT have any commission in this payrun yet
    const payRun = result.data as any
    const lineItem = payRun.lineItems.find((l: any) => l.teamMemberId === staffId)
    
    expect(lineItem).toBeUndefined() // No valid commissions
    
    // Cleanup the dummy payrun
    await db.payRun.delete({ where: { id: payRun.id } })
  })

  it("should shift commissions to pending when invoice is finalized", async () => {
    await checkoutService.finalizeInvoice(workspaceId, invoiceId)

    const commissions = await db.commissionLedger.findMany({
      where: { workspaceId, invoiceId }
    })

    expect(commissions.length).toBe(1)
    expect(commissions[0].status).toBe("pending") // Now payable!
  })

  it("should include pending commissions in the PayRun", async () => {
    const result = await createPayRunAction({ periodStart, periodEnd })
    expect(result.success).toBe(true)
    
    const payRun = result.data as any
    const lineItem = payRun.lineItems.find((l: any) => l.teamMemberId === staffId)
    
    expect(lineItem).toBeDefined()
    expect(Number(lineItem.commissions)).toBe(50)
  })

  it("should mark commissions as paid when PayRun is marked paid, preventing double-payments", async () => {
    // 1. Get the current payrun (which is draft)
    const payRuns = await db.payRun.findMany({ where: { workspaceId } })
    const currentPayRun = payRuns[0]

    // 2. Mark it paid
    const result = await markPayRunPaidAction(currentPayRun.id)
    expect(result.success).toBe(true)

    // 3. Verify underlying commissions are now paid
    const commissions = await db.commissionLedger.findMany({
      where: { workspaceId, invoiceId }
    })
    expect(commissions[0].status).toBe("paid")

    // 4. Try generating another payrun for the exact same dates
    const secondPayRun = await createPayRunAction({ periodStart, periodEnd })
    expect(secondPayRun.success).toBe(true)
    
    const secondData = secondPayRun.data as any
    const lineItem = secondData.lineItems.find((l: any) => l.teamMemberId === staffId)
    
    // Should be completely empty because the commissions are already 'paid'
    expect(lineItem).toBeUndefined()
  })
})
