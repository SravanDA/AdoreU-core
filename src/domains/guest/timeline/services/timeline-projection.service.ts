import { TimelineProjection, DomainEvent, TimelineThread } from '../types';
import { TimelineStreamService } from './timeline-stream.service';

export class TimelineProjectionService {
  /**
   * Generates a Customer Timeline Projection.
   * Pulls all raw events for a customer, groups them by thread, and extracts moments.
   */
  static async getCustomerProjection(workspaceId: string, customerId: string): Promise<TimelineProjection> {
    const rawEventsRaw = await TimelineStreamService.getEventsForEntity(workspaceId, customerId, 'customer');
    const rawEvents = rawEventsRaw as unknown as DomainEvent[];
    const moments = rawEvents.filter(e => (e.metadata as any)?.isMoment === true);

    const threadMap = new Map<string, DomainEvent[]>();
    const unthreadedEvents: DomainEvent[] = [];

    rawEvents.forEach(event => {
      if (event.threadId) {
        if (!threadMap.has(event.threadId)) {
          threadMap.set(event.threadId, []);
        }
        threadMap.get(event.threadId)!.push(event);
      } else {
        unthreadedEvents.push(event);
      }
    });

    const threads: TimelineThread[] = Array.from(threadMap.entries()).map(([threadId, events]) => {
      // Sort oldest to newest inside the thread
      events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      return {
        id: threadId,
        title: `Thread (${events.length} events)`,
        startTime: events[0].timestamp,
        endTime: events[events.length - 1].timestamp,
        events,
        status: 'completed'
      };
    });

    return {
      targetId: customerId,
      targetType: 'customer',
      events: rawEvents,
      threads,
      moments
    };
  }

  // Future projections:
  // static async getStaffProjection(staffId: string)
  // static async getBusinessProjection(workspaceId: string)
  // static async getJourneyProjection(journeyId: string)
}
