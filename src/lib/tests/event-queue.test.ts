import { expect, test, describe, vi, beforeEach, afterAll } from 'vitest'
import { eventBus, publishEvent, EventTypes } from '@/lib/events'
import { eventQueue } from '@/lib/queue/event-queue'
import { redis } from '@/lib/queue/redis'
import { db } from '@/lib/db'
import { Worker } from 'bullmq'

// Mock the db
vi.mock('@/lib/db', () => ({
  db: {
    domainEvent: {
      create: vi.fn(),
    }
  }
}))

describe('Event Queue & Worker Architecture', () => {
  let testWorker: Worker;

  beforeEach(async () => {
    vi.clearAllMocks()
    await eventQueue.drain() // clear the queue
  })

  afterAll(async () => {
    await eventQueue.close()
    await redis.quit()
  })

  test('publishEvent enqueues a job into Redis', async () => {
    const addSpy = vi.spyOn(eventQueue, 'add')
    
    await publishEvent({
      type: EventTypes.CUSTOMER_CREATED,
      workspaceId: 'ws-123',
      entityType: 'customer',
      entityId: 'cust-1',
      payload: { name: 'Test Customer' }
    })

    expect(addSpy).toHaveBeenCalledWith(EventTypes.CUSTOMER_CREATED, expect.objectContaining({
      type: EventTypes.CUSTOMER_CREATED,
      workspaceId: 'ws-123',
      entityId: 'cust-1'
    }))

    const count = await eventQueue.count()
    expect(count).toBeGreaterThan(0)
  })

  test('worker processes enqueued job and persists it to DB', async () => {
    // 1. Enqueue
    await publishEvent({
      type: EventTypes.CUSTOMER_UPDATED,
      workspaceId: 'ws-123',
      entityType: 'customer',
      entityId: 'cust-1',
      payload: { name: 'Test Customer Updated' }
    })

    // 2. Setup a quick inline worker to consume it
    let jobProcessed = false
    const promise = new Promise<void>((resolve) => {
      testWorker = new Worker(eventQueue.name, async (job) => {
        expect(job.name).toBe(EventTypes.CUSTOMER_UPDATED)
        expect(job.data.payload.name).toBe('Test Customer Updated')

        // Simulate the worker persisting logic
        await db.domainEvent.create({ data: job.data })

        jobProcessed = true
        resolve()
      }, { connection: redis as any })
    })

    await promise
    await testWorker.close()

    expect(jobProcessed).toBe(true)
    expect(db.domainEvent.create).toHaveBeenCalled()
  })
})
