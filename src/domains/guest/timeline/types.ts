export type EventSeverity = 'neutral' | 'positive' | 'warning' | 'critical';

export interface DomainEvent {
  id: string;
  type: string; // e.g. 'consultation.completed', 'payment.failed', 'customer.walkout'
  timestamp: Date;
  entityId: string; // the primary entity (e.g. customerId)
  entityType: 'customer' | 'staff' | 'business' | 'journey';
  actorId?: string; // who performed the action
  severity: EventSeverity;
  title: string;
  description: string;
  metadata: Record<string, any>;
  isRelationshipMoment: boolean;
  threadId?: string; // links events together (e.g. a specific visit sequence)
}

export interface TimelineThread {
  id: string;
  title: string;
  startTime: Date;
  endTime?: Date;
  events: DomainEvent[];
  status: 'active' | 'completed' | 'abandoned';
}

export interface TimelineProjection {
  targetId: string;
  targetType: 'customer' | 'staff' | 'business' | 'journey';
  events: DomainEvent[]; // Raw flattened events or threaded events
  threads: TimelineThread[];
  moments: DomainEvent[]; // Pre-filtered Relationship Moments
}
