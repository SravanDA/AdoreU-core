"use server"

import { loadSession } from "@/lib/session"
import { ok, fail, type ActionResult } from "@/lib/action-result"
import { unstable_cache, revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { formatInTimeZone } from "date-fns-tz"
import { addMinutes, startOfDay } from "date-fns"

import { todayOrchestratorService } from "../services/today-orchestrator.service"
import { snoozedActionRepository } from "../repositories/snoozed-action.repository"
import { dismissedActionRepository } from "../repositories/dismissed-action.repository"
import { todayEventRepository } from "../repositories/today-event.repository"
import { todayWorkspaceRepository } from "../repositories/today-workspace.repository"
import type {
  TodayMeta,
  ActionExecutionType,
  DismissReason,
} from "../types/owner-today.types"

const CACHE_TTL = 60 // 60 seconds
const CACHE_TAGS = ["today"]

export async function getMetaAction(branchId?: string): Promise<ActionResult<TodayMeta>> {
  try {
    const session = await loadSession()
    const meta = await unstable_cache(
      async () => todayOrchestratorService.getMeta(session.workspace.id, branchId),
      [`today-meta-${session.workspace.id}-${branchId || "none"}`],
      { revalidate: CACHE_TTL, tags: CACHE_TAGS }
    )()
    return ok(meta)
  } catch (e) {
    return fail(e)
  }
}

export async function getPulseAction(branchId?: string) {
  try {
    const session = await loadSession()
    const data = await unstable_cache(
      async () => todayOrchestratorService.getPulse(session.workspace.id, branchId),
      [`today-pulse-${session.workspace.id}-${branchId || "none"}`],
      { revalidate: CACHE_TTL, tags: CACHE_TAGS }
    )()
    return ok(data)
  } catch (e) {
    return fail(e)
  }
}

export async function getMissionAction(branchId?: string) {
  try {
    const session = await loadSession()
    const data = await unstable_cache(
      async () => todayOrchestratorService.getMission(session.workspace.id, session.user.id, session.user.fullName, branchId),
      [`today-mission-${session.workspace.id}-${session.user.id}-${branchId || "none"}`],
      { revalidate: CACHE_TTL, tags: CACHE_TAGS }
    )()
    return ok(data)
  } catch (e) {
    return fail(e)
  }
}

export async function getMomentsAction(branchId?: string) {
  try {
    const session = await loadSession()
    const data = await unstable_cache(
      async () => todayOrchestratorService.getMoments(session.workspace.id, branchId),
      [`today-moments-${session.workspace.id}-${branchId || "none"}`],
      { revalidate: CACHE_TTL, tags: CACHE_TAGS }
    )()
    return ok(data)
  } catch (e) {
    return fail(e)
  }
}

export async function getFloorAction(branchId?: string) {
  try {
    const session = await loadSession()
    const data = await unstable_cache(
      async () => todayOrchestratorService.getFloor(session.workspace.id, branchId),
      [`today-floor-${session.workspace.id}-${branchId || "none"}`],
      { revalidate: CACHE_TTL, tags: CACHE_TAGS }
    )()
    return ok(data)
  } catch (e) {
    return fail(e)
  }
}

// ─── Interaction Actions ──────────────────────────────────────────────────────

export async function recordActionIntentAction(
  actionId: string,
  executionType: ActionExecutionType,
  customerId?: string
): Promise<ActionResult<boolean>> {
  try {
    const session = await loadSession()
    
    await todayEventRepository.emit(
      session.workspace.id,
      session.user.id,
      "ACTION_INTENT_RECORDED",
      { actionId, executionType, customerId }
    )

    if (executionType === "whatsapp_sent" || executionType === "call_completed" || executionType === "note_added") {
      await todayEventRepository.emit(
        session.workspace.id,
        session.user.id,
        "ACTION_COMPLETED",
        { actionId, executionType, customerId }
      )
    }

    revalidatePath("/today")
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}

export async function snoozeActionAction(
  actionId: string
): Promise<ActionResult<{ snoozedUntil: string }>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const userId = session.user.id

    const count = await snoozedActionRepository.getSnoozeCount(actionId, userId)
    
    if (count >= 2) {
      // Third strike = auto-dismiss
      await dismissActionAction(actionId, "NOT_NOW")
      return ok({ snoozedUntil: "dismissed" })
    }

    // Next schedule gap is mocked here to be +2 hours for V1.
    // In V2, we use todayPulseService.nextGap.
    const snoozedUntil = addMinutes(new Date(), 120)

    await snoozedActionRepository.snooze(workspaceId, userId, actionId, snoozedUntil)
    
    await todayEventRepository.emit(
      workspaceId,
      userId,
      "ACTION_SNOOZED",
      { actionId, snoozeCount: count + 1, snoozedUntil: snoozedUntil.toISOString() }
    )

    revalidatePath("/today") // Uncomment when cache is active
    return ok({ snoozedUntil: snoozedUntil.toISOString() })
  } catch (e) {
    return fail(e)
  }
}

export async function dismissActionAction(
  actionId: string,
  reason: DismissReason
): Promise<ActionResult<boolean>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id
    const userId = session.user.id
    const config = await todayWorkspaceRepository.getConfig(workspaceId)

    // Expires at midnight of the NEXT day
    const now = new Date()
    const nextMidnight = addMinutes(startOfDay(addMinutes(now, 24 * 60)), 24 * 60)

    await dismissedActionRepository.dismiss(workspaceId, userId, actionId, reason, nextMidnight)

    await todayEventRepository.emit(
      workspaceId,
      userId,
      "ACTION_DISMISSED",
      { actionId, reason }
    )

    revalidatePath("/today")
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}

export async function undoDismissAction(
  actionId: string
): Promise<ActionResult<boolean>> {
  try {
    const session = await loadSession()
    await dismissedActionRepository.undoDismiss(actionId, session.user.id)
    
    await todayEventRepository.emit(
      session.workspace.id,
      session.user.id,
      "ACTION_UNDONE",
      { actionId }
    )

    revalidatePath("/today")
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}

// ─── Moment Actions ───────────────────────────────────────────────────────────

export async function confirmPreparationAction(
  appointmentId: string
): Promise<ActionResult<boolean>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    await db.appointmentNote.create({
      data: {
        workspaceId,
        appointmentId,
        type: "PREPARATION_CONFIRMED",
        confirmedBy: session.user.id,
        confirmedAt: new Date(),
      }
    })

    await todayEventRepository.emit(
      workspaceId,
      session.user.id,
      "MOMENT_PREPARED",
      { momentId: appointmentId, momentType: "vip" }
    )

    revalidatePath("/today")
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}

export async function addBirthdayNoteAction(
  appointmentId: string,
  note: string
): Promise<ActionResult<boolean>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    await db.appointmentNote.create({
      data: {
        workspaceId,
        appointmentId,
        type: "BIRTHDAY_NOTED",
        content: note,
        confirmedBy: session.user.id,
        confirmedAt: new Date(),
      }
    })

    await todayEventRepository.emit(
      workspaceId,
      session.user.id,
      "MOMENT_PREPARED",
      { momentId: appointmentId, momentType: "birthday" }
    )

    revalidatePath("/today")
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}

export async function recordWelcomeSentAction(
  appointmentId: string
): Promise<ActionResult<boolean>> {
  try {
    const session = await loadSession()
    const workspaceId = session.workspace.id

    await db.appointmentNote.create({
      data: {
        workspaceId,
        appointmentId,
        type: "WELCOME_SENT",
        confirmedBy: session.user.id,
        confirmedAt: new Date(),
      }
    })

    await todayEventRepository.emit(
      workspaceId,
      session.user.id,
      "CUSTOMER_CONTACTED",
      { customerId: "unknown", channel: "whatsapp" } // Requires lookup in real implementation
    )

    revalidatePath("/today")
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}
