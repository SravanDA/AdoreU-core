"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import type { BusinessDecision } from "../types/business.types"
import { revalidatePath } from "next/cache"
import { BusinessDecisionStatus } from "@prisma/client"

export async function executeDecisionAction(decision: BusinessDecision) {
  const { workspace } = await loadSession()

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

  // 2. We trigger revalidation so the UI knows to update (e.g., to fetch active decisions)
  revalidatePath("/business")
  
  // 3. Return the created record ID so the client can perform the physical action
  return record.id
}

export async function dismissDecisionAction(decision: BusinessDecision) {
  const { workspace } = await loadSession()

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
}
