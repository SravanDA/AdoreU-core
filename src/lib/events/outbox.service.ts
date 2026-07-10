import { Prisma } from "@prisma/client"
import { BaseDomainEvent } from "@/lib/events"
import { eventQueue } from "@/lib/queue/event-queue"

export const outboxService = {
  /**
   * Appends an event to the DomainEvent table inside a transaction.
   * This guarantees that the event is only persisted if the business transaction succeeds.
   */
  async append(tx: any, event: Omit<BaseDomainEvent, "timestamp">) {
    const timestamp = new Date()
    const record = await tx.domainEvent.create({
      data: {
        type: event.type,
        workspaceId: event.workspaceId,
        entityType: event.entityType,
        entityId: event.entityId,
        actorType: "user",
        actorId: event.performedBy,
        payload: event.payload as any,
        occurredAt: timestamp,
      }
    })
    
    // We return a function to publish the event to the queue AFTER the transaction commits
    return async () => {
      const fullEvent: BaseDomainEvent = { ...event, timestamp }
      await eventQueue.add(event.type, fullEvent, {
        jobId: record.id,
        attempts: 3,
        backoff: { type: "exponential", delay: 1000 }
      })
    }
  }
}
