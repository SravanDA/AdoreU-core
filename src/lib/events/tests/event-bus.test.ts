import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest'
import { eventBus, publishEvent, EventTypes } from '@/lib/events'
import { clearWorkspaceData } from '@/test/db-setup'
import { db } from '@/lib/db'

describe('Event Bus Integrity Integration', () => {
  let workspaceId: string

  beforeAll(async () => {
    const ws = await db.workspace.create({
      data: {
        name: 'Event Test Workspace',
        slug: `event-test-${Date.now()}`,
        type: 'salon',
        status: 'active'
      }
    })
    workspaceId = ws.id
  })

  afterAll(async () => {
    await clearWorkspaceData(workspaceId)
  })

  it('publishes event to database and emits to memory bus', async () => {
    const handler = vi.fn()
    eventBus.on(EventTypes.APPOINTMENT_BOOKED, handler)

    const testEvent = {
      type: EventTypes.APPOINTMENT_BOOKED,
      workspaceId,
      entityType: 'appointment',
      entityId: 'apt_1',
      performedBy: 'usr_1',
      payload: { service: 'Massage' }
    }

    await publishEvent(testEvent)

    // Verify DB persistence
    const savedEvent = await db.domainEvent.findFirst({
      where: { workspaceId, entityId: 'apt_1' }
    })
    expect(savedEvent).toBeDefined()
    expect(savedEvent?.type).toBe(EventTypes.APPOINTMENT_BOOKED)

    // Verify memory bus handler fired
    expect(handler).toHaveBeenCalledWith(expect.objectContaining({
      type: EventTypes.APPOINTMENT_BOOKED,
      payload: { service: 'Massage' }
    }))
  })

  it('executes multiple handlers for the same event type', async () => {
    const handler1 = vi.fn()
    const handler2 = vi.fn()
    eventBus.on(EventTypes.INVOICE_FINALIZED, handler1)
    eventBus.on(EventTypes.INVOICE_FINALIZED, handler2)

    await eventBus.emit(EventTypes.INVOICE_FINALIZED, { id: 'inv_1' })

    expect(handler1).toHaveBeenCalled()
    expect(handler2).toHaveBeenCalled()
  })
})
