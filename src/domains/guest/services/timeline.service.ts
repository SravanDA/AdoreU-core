import { formatCurrencyServer } from "@/lib/currency.server"
import { db } from "@/lib/db"

export type TimelineEvent = {
  id: string
  date: Date
  type: string
  title: string
  description: string
  metadata?: any
}

export const timelineService = {
  /**
   * Aggregates various system events into a single chronological timeline for the Customer 360 view.
   */
  async getCustomerTimeline(workspaceId: string, customerId: string): Promise<TimelineEvent[]> {
    // 1. Fetch Domain Events (Phase 1)
    const domainEvents = await db.domainEvent.findMany({
      where: {
        workspaceId,
        entityType: "customer",
        entityId: customerId
      },
      orderBy: { occurredAt: "desc" },
      take: 20
    })

    // 2. Fetch Memories (Phase 5 Lineage)
    const memories = await db.relationshipMemory.findMany({
      where: {
        workspaceId,
        customerId
      },
      orderBy: { createdAt: "desc" },
      take: 10
    })

    // 3. Fetch Invoices (Phase 4)
    const invoices = await db.invoice.findMany({
      where: {
        workspaceId,
        customerId,
        status: "paid"
      },
      orderBy: { createdAt: "desc" },
      take: 10
    })

    // Combine and format
    const timeline: TimelineEvent[] = []

    for (const event of domainEvents) {
      timeline.push({
        id: `event_${event.id}`,
        date: event.occurredAt,
        type: "system_event",
        title: `Event: ${event.type}`,
        description: `Triggered by ${event.actorId || "system"}`,
        metadata: event.payload
      })
    }

    for (const memory of memories) {
      timeline.push({
        id: `memory_${memory.id}`,
        date: memory.createdAt,
        type: "memory",
        title: memory.title,
        description: memory.content,
        metadata: { category: memory.category, confidence: memory.confidence }
      })
    }

    for (const invoice of invoices) {
      timeline.push({
        id: `invoice_${invoice.id}`,
        date: invoice.createdAt,
        type: "invoice",
        title: `Invoice Paid: ${invoice.invoiceNumber}`,
        description: `Amount: $${await formatCurrencyServer(invoice.totalAmount.toString())}`,
        metadata: { discountAmount: invoice.discountAmount }
      })
    }

    // Sort descending by date
    return timeline.sort((a, b) => b.date.getTime() - a.date.getTime())
  }
}
