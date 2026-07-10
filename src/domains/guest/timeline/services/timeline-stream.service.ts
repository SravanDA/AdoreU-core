import { db } from '@/lib/db';
import { DomainEvent } from '../types';

export class TimelineStreamService {
  /**
   * Universal Event Bus backed by Prisma.
   */

  static async appendEvent(event: {
    workspaceId: string;
    type: string;
    entityId: string;
    entityType: string;
    actorType?: string;
    actorId?: string;
    severity?: string;
    title: string;
    description: string;
    metadata?: any;
    isRelationshipMoment?: boolean;
    threadId?: string;
  }): Promise<void> {
    try {
      const payload = {
        title: event.title,
        description: event.description,
        severity: event.severity || 'neutral',
        isRelationshipMoment: event.isRelationshipMoment || false,
        threadId: event.threadId
      };

      await db.domainEvent.create({
        data: {
          workspaceId: event.workspaceId,
          type: event.type,
          entityId: event.entityId,
          entityType: event.entityType,
          actorType: event.actorType || 'system',
          actorId: event.actorId,
          payload: payload,
          metadata: event.metadata || {},
          occurredAt: new Date(),
        }
      });
    } catch (error) {
      console.error('[TimelineStreamService] Failed to append event:', error);
      // Fail silently to prevent crashing critical business logic, 
      // but in production this should queue to a retry mechanism.
    }
  }

  static async getEventsForEntity(workspaceId: string, entityId: string, entityType: string) {
    const events = await db.domainEvent.findMany({
      where: { workspaceId, entityId, entityType },
      orderBy: { occurredAt: 'desc' }
    });
    
    return events.map(e => ({
      id: e.id,
      type: e.type,
      timestamp: e.occurredAt,
      entityId: e.entityId,
      entityType: e.entityType,
      actorType: e.actorType,
      actorId: e.actorId,
      severity: (e.payload as any)?.severity || 'neutral',
      title: (e.payload as any)?.title || e.type,
      description: (e.payload as any)?.description || '',
      metadata: e.metadata,
      isRelationshipMoment: (e.payload as any)?.isRelationshipMoment || false,
      threadId: (e.payload as any)?.threadId
    }));
  }

  static async getEventsByThread(workspaceId: string, threadId: string) {
    // Note: Since threadId is inside payload JSON, this requires a raw query or filtering.
    // For now, filtering in memory or standard Prisma JSON filter:
    const events = await db.domainEvent.findMany({
      where: { 
        workspaceId,
        payload: { path: ['threadId'], equals: threadId }
      },
      orderBy: { occurredAt: 'asc' }
    });
    
    return events.map(e => ({
      id: e.id,
      type: e.type,
      timestamp: e.occurredAt,
      entityId: e.entityId,
      entityType: e.entityType,
      actorType: e.actorType,
      actorId: e.actorId,
      severity: (e.payload as any)?.severity || 'neutral',
      title: (e.payload as any)?.title || e.type,
      description: (e.payload as any)?.description || '',
      metadata: e.metadata,
      isRelationshipMoment: (e.payload as any)?.isRelationshipMoment || false,
      threadId: (e.payload as any)?.threadId
    }));
  }
}
