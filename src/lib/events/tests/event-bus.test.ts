import { describe, it, expect, vi, beforeEach } from 'vitest'
import { eventBus, publishEvent, EventTypes } from '@/lib/events'
import { db } from '@/lib/db'

vi.mock('@/lib/db', () => ({
  db: {
    workspace: {
      create: vi.fn().mockResolvedValue({ id: 'test-ws-123' })
    },
    domainEvent: {
      findFirst: vi.fn(),
      create: vi.fn().mockResolvedValue({})
    }
  }
}))

vi.mock('@/lib/queue/event-queue', () => ({
  eventQueue: {
    add: vi.fn().mockResolvedValue({})
  }
}))

describe('Event Bus Integrity Integration', () => {
  let workspaceId: string

  beforeEach(() => {
    vi.clearAllMocks()
    workspaceId = 'test-ws-123'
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
    expect(db.domainEvent.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        type: EventTypes.APPOINTMENT_BOOKED,
        entityId: 'apt_1'
      })
    }))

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
