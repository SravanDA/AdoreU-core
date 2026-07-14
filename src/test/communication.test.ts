import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { db } from "@/lib/db"
import { communicationEngine } from "@/domains/communication/services/communication.service"
import { PreparedActionService } from "@/domains/intelligence/core/prepared-action.service"

describe("WhatsApp Intent Confirmation Flow", () => {
  let testWorkspaceId: string
  let testCustomerId: string

  beforeAll(async () => {
    // Setup test workspace and customer
    const workspace = await db.workspace.create({
      data: {
        name: "Test Comm Salon",
        slug: `test-comm-${Date.now()}`,
        type: "salon",
        status: "active",
      }
    })
    testWorkspaceId = workspace.id

    const customer = await db.customer.create({
      data: {
        workspaceId: testWorkspaceId,
        fullName: "Test Guest",
        phone: "+919876543210",
        status: "active",
        marketingOptIn: true,
      }
    })
    testCustomerId = customer.id
  })

  afterAll(async () => {
    // Cleanup
    if (testWorkspaceId) {
      await db.preparedAction.deleteMany({ where: { workspaceId: testWorkspaceId } })
      await db.interactionLog.deleteMany({ where: { workspaceId: testWorkspaceId } })
      await db.customer.deleteMany({ where: { workspaceId: testWorkspaceId } })
      await db.workspace.delete({ where: { id: testWorkspaceId } })
    }
  })

  it("should create a pending intent and NOT log as a sent message for WhatsApp", async () => {
    // 1. Dispatch WhatsApp message
    const result = await communicationEngine.dispatch({
      workspaceId: testWorkspaceId,
      customerId: testCustomerId,
      channel: "whatsapp",
      templateName: "guest_recovery_standard",
      variables: { context: "testing" }
    })

    expect(result.success).toBe(true)
    expect(result.isIntent).toBe(true)
    expect(result.waUrl).toBeDefined()
    expect(result.interactionId).toBeDefined()

    // 2. Verify it's logged as an intent, not a message
    const interaction = await db.interactionLog.findUnique({ where: { id: result.interactionId } })
    expect(interaction?.type).toBe("intent")
    expect(interaction?.content).toContain("Drafted")
    expect(interaction?.content).toContain("Pending confirmation")
  })

  it("should properly advance a PreparedAction to pending_intent_confirmation status", async () => {
    // 1. Create a fake prepared action
    const action = await PreparedActionService.propose({
      workspaceId: testWorkspaceId,
      actionType: "recovery_message",
      title: "Recover Guest",
      description: "Test recovery",
      confidence: 90,
      reasoning: [],
      actionPayload: {
        customerId: testCustomerId,
        channel: "whatsapp",
        templateName: "guest_recovery_standard"
      },
      expiresAt: new Date(Date.now() + 86400000)
    })

    // 2. Execute it
    const updatedAction = await PreparedActionService.execute(action.id)

    // 3. Verify it's pending confirmation and not fully executed
    expect(updatedAction.status).toBe("pending_intent_confirmation")
    expect(updatedAction.executedAt).toBeNull() // Should not have an execution timestamp yet
    
    // We expect the executionResult to contain the interactionId so the UI knows what to confirm
    const execResult = updatedAction.executionResult as any
    expect(execResult.isIntent).toBe(true)
    expect(execResult.interactionId).toBeDefined()

    // 4. Confirm the intent
    const confirmResult = await communicationEngine.confirmIntent(
      testWorkspaceId, 
      execResult.interactionId, 
      "test-user"
    )

    expect(confirmResult.success).toBe(true)
    expect(confirmResult.interaction.type).toBe("message")
    expect(confirmResult.interaction.content).toContain("Sent guest_recovery_standard")
    expect(confirmResult.interaction.content).not.toContain("Drafted")
  })
})
