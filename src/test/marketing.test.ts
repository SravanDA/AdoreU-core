import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { db } from "@/lib/db"
import { communicationEngine } from "@/domains/communication/services/communication.service"
import { automationOrchestrator } from "@/domains/automation/services/automation-orchestrator.service"

describe("Automation & Marketing Audit Engine", () => {
  let workspaceId: string
  let optedInCustomerId: string
  let optedOutCustomerId: string
  let appointmentId: string

  beforeAll(async () => {
    // 1. Setup Workspace
    const workspace = await db.workspace.create({
      data: {
        name: "Marketing Test Salon",
        slug: `marketing-test-${Date.now()}`,
        type: "salon",
        status: "active",
      }
    })
    workspaceId = workspace.id

    // 2. Setup Customer 1 (Fully Opted In)
    const optedInCustomer = await db.customer.create({
      data: {
        workspaceId,
        fullName: "Opted In Customer",
        phone: "+919876543222",
        status: "active",
        marketingOptIn: true,
        reminderOptIn: true,
      }
    })
    optedInCustomerId = optedInCustomer.id

    // 3. Setup Customer 2 (Fully Opted Out)
    const optedOutCustomer = await db.customer.create({
      data: {
        workspaceId,
        fullName: "Opted Out Customer",
        phone: "+919876543233",
        status: "active",
        marketingOptIn: false,
        reminderOptIn: false,
      }
    })
    optedOutCustomerId = optedOutCustomer.id
    
    appointmentId = `appt-${Date.now()}`
  })

  afterAll(async () => {
    if (workspaceId) {
      await db.interactionLog.deleteMany({ where: { workspaceId } })
      await db.customer.deleteMany({ where: { workspaceId } })
      await db.workspace.delete({ where: { id: workspaceId } })
    }
  })

  it("should successfully dispatch marketing messages to opted-in customers", async () => {
    const result = await communicationEngine.dispatch({
      workspaceId,
      customerId: optedInCustomerId,
      channel: "whatsapp",
      templateName: "guest_recovery_standard",
      variables: { context: "It's been a while!" }
    })

    expect(result.success).toBe(true)
    expect(result.isIntent).toBe(true)
    expect(result.interactionId).toBeDefined()
  })

  it("should block marketing messages to opted-out customers", async () => {
    const result = await communicationEngine.dispatch({
      workspaceId,
      customerId: optedOutCustomerId,
      channel: "whatsapp",
      templateName: "guest_recovery_standard",
      variables: { context: "It's been a while!" }
    })

    expect(result.success).toBe(false)
    // @ts-ignore - we know reason exists when success is false
    expect(result.reason).toContain("opted out of marketing")
  })

  it("should block transactional messages to opted-out customers", async () => {
    const result = await communicationEngine.dispatch({
      workspaceId,
      customerId: optedOutCustomerId,
      channel: "whatsapp",
      templateName: "appointment_confirmation",
      variables: { time: "Tomorrow at 10 AM" }
    })

    expect(result.success).toBe(false)
    // @ts-ignore - we know reason exists when success is false
    expect(result.reason).toContain("opted out of transactional")
  })

  it("should create interactions when automation orchestrator triggers appointment booked", async () => {
    await automationOrchestrator.handleAppointmentBooked({
      workspaceId,
      customerId: optedInCustomerId,
      startsAt: new Date(),
    })

    const interactions = await db.interactionLog.findMany({
      where: {
        workspaceId,
        customerId: optedInCustomerId,
        content: { contains: "appointment_confirmation" }
      }
    })

    expect(interactions.length).toBeGreaterThan(0)
    expect(interactions[0].type).toBe("intent")
  })

  it("should respect opt-outs even when triggered by automation orchestrator", async () => {
    await automationOrchestrator.handleAppointmentBooked({
      workspaceId,
      customerId: optedOutCustomerId,
      startsAt: new Date(),
    })

    // Because it fails silently internally with .catch(), we just verify no interaction was created
    const interactions = await db.interactionLog.findMany({
      where: {
        workspaceId,
        customerId: optedOutCustomerId,
        content: { contains: "appointment_confirmation" }
      }
    })

    expect(interactions.length).toBe(0)
  })
})
