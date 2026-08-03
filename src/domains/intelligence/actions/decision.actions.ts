"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import type { BusinessDecision } from "../types/business.types"
import { revalidatePath } from "next/cache"
import { BusinessDecisionStatus } from "@prisma/client"
import { withAuth, withCapability } from "@/lib/action-guards"

export const executeDecisionAction = withCapability("intelligence:decision.edit", async (session, decision: BusinessDecision) => {
  const workspace = session.workspace

  // 1. Create or update the BusinessDecisionRecord in the database
  const record = await db.businessDecisionRecord.create({
    data: {
      workspaceId: workspace.id,
      sourceType: decision.sourceType,
      sourceId: decision.sourceId || "global",
      title: decision.title,
      actionType: decision.recommendedAction.type,
      status: BusinessDecisionStatus.waiting_for_outcome,
      successCriteria: decision.successCriteria as any || null,
    }
  })

  // 2. Execute the action via the registry
  let executorResult: any = null
  try {
    const { routeDecisionToExecutor } = await import("@/domains/intelligence/core/action-executors")
    executorResult = await routeDecisionToExecutor(workspace.id, decision)
  } catch (err) {
    console.error("Failed to execute decision action", err)
  }

  // 3. We trigger revalidation so the UI knows to update (e.g., to fetch active decisions)
  revalidatePath("/business")
  
  // 4. Return the created record ID and the executor result
  return { recordId: record.id, result: executorResult }
})

export const dismissDecisionAction = withCapability("intelligence:decision.edit", async (session, decision: BusinessDecision) => {
  const workspace = session.workspace

  // 1. Snooze for 7 days
  const snoozedUntil = new Date()
  snoozedUntil.setDate(snoozedUntil.getDate() + 7)

  await db.businessDecisionRecord.create({
    data: {
      workspaceId: workspace.id,
      sourceType: decision.sourceType,
      sourceId: decision.sourceId || "global",
      title: decision.title,
      actionType: decision.recommendedAction.type,
      status: BusinessDecisionStatus.snoozed,
      snoozedUntil,
    }
  })

  revalidatePath("/business")
})

export const confirmIntentAction = withCapability("intelligence:decision.edit", async (session, interactionId: string, actionId?: string) => {
  const workspace = session.workspace
  const { communicationEngine } = await import("@/domains/communication/services/communication.service")
  
  // 1. Confirm the communication intent
  await communicationEngine.confirmIntent(workspace.id, interactionId, session.user.id)
  
  // 2. If it was triggered from a PreparedAction, mark the action as executed
  if (actionId) {
    await db.preparedAction.update({
      where: { id: actionId },
      data: {
        status: "executed",
        executedAt: new Date()
      }
    })
  }

  // 3. Revalidate paths
  revalidatePath("/business")
  revalidatePath("/customers")
  revalidatePath("/today")

  return { success: true }
})
