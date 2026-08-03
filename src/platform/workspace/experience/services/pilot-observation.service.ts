import { logger } from "@/lib/logger"
export interface PilotEvent {
  userId: string;
  role: string;
  context: string;
  eventType: 'SCREEN_VISIT' | 'ACTION_TAKEN' | 'ERROR' | 'BACKTRACK' | 'ABANDONED_FLOW';
  metadata: Record<string, any>;
  durationMs?: number;
  timestamp: Date;
}

export class PilotObservationService {
  /**
   * Logs telemetry events during the pilot.
   * In production, this writes to a TelemetryLog table or an external observability tool.
   */
  static async logEvent(event: Omit<PilotEvent, 'timestamp'>): Promise<void> {
    const fullEvent: PilotEvent = {
      ...event,
      timestamp: new Date()
    };

    // Console logging for developer visibility during pilot prep
    logger.info(`[PILOT_TELEMETRY] ${fullEvent.eventType} | Role: ${fullEvent.role} | Context: ${fullEvent.context}`);
    if (fullEvent.durationMs) {
      logger.info(`  -> Duration: ${fullEvent.durationMs}ms`);
    }
    logger.info(`  -> Metadata:`, fullEvent.metadata);

    try {
      const { db } = await import("@/lib/db");
      await db.auditLog.create({
        data: {
          entityType: "pilot_observation",
          entityId: fullEvent.eventType,
          action: fullEvent.context,
          fieldName: fullEvent.role,
          oldValue: fullEvent.durationMs?.toString(),
          newValue: JSON.stringify(fullEvent.metadata),
          performedBy: fullEvent.userId || "SYSTEM",
        }
      });
    } catch (e) {
      console.error("[PILOT_TELEMETRY] Failed to write to DB", e);
    }
  }

  static logScreenVisit(userId: string, role: string, context: string, screenName: string) {
    this.logEvent({
      userId, role, context, eventType: 'SCREEN_VISIT',
      metadata: { screenName }
    });
  }

  static logAction(userId: string, role: string, context: string, actionName: string, durationMs?: number) {
    this.logEvent({
      userId, role, context, eventType: 'ACTION_TAKEN',
      metadata: { actionName },
      durationMs
    });
  }

  static logError(userId: string, role: string, context: string, errorMessage: string) {
    this.logEvent({
      userId, role, context, eventType: 'ERROR',
      metadata: { errorMessage }
    });
  }

  static logBacktrack(userId: string, role: string, context: string, fromScreen: string, toScreen: string) {
    this.logEvent({
      userId, role, context, eventType: 'BACKTRACK',
      metadata: { fromScreen, toScreen }
    });
  }

  static logAbandonedFlow(userId: string, role: string, context: string, flowName: string, timeSpentMs: number) {
    this.logEvent({
      userId, role, context, eventType: 'ABANDONED_FLOW',
      metadata: { flowName },
      durationMs: timeSpentMs
    });
  }
}
