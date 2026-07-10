// AdoreU — Today Domain: Event Repository
// Owner: today domain
// Rule: PII safe. No names, no phone numbers, no message contents. IDs only.

import { db } from "@/lib/db"
import { Prisma } from "@prisma/client"
import type { TodayEventType, TodayEventPayload } from "../types/owner-today.types"

export const todayEventRepository = {
  /**
   * Emits an analytics/learning event for the Today domain.
   * Runs "fire and forget" in a production environment (handled by caller).
   */
  async emit<T extends TodayEventType>(
    workspaceId: string,
    actorId: string,
    type: T,
    payload: TodayEventPayload[T]
  ): Promise<void> {
    try {
      await db.todayEvent.create({
        data: {
          workspaceId,
          actorId,
          type,
          // Store payload as JSON. PII safety is enforced by TodayEventPayload type.
          payload: payload as Prisma.InputJsonValue,
        }
      })
    } catch (e) {
      // In a real app, send to error tracker (Sentry) but do not fail the request
      console.error("[TodayEventRepository] Failed to emit event", type, e)
    }
  }
}
