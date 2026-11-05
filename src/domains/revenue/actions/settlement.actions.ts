"use server"

import { loadSession } from "@/lib/session"
import { settlementService } from "../services/settlement.service"
import { requireCapability } from "@/lib/capability"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"

export async function previewDailySettlement(dateStr: string) {
  try {
    const { workspace } = await loadSession()
    const result = await settlementService.previewDailySettlement(workspace.id, new Date(dateStr))
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function closeOutDay(dateStr: string, actualCash: number, note?: string) {
  try {
    const { workspace, user } = await loadSession()
    await requireCapability({ workspaceId: workspace.id, userId: user.id, capabilityCode: "business:settle_day" })
    const result = await settlementService.closeOutDay(workspace.id, new Date(dateStr), actualCash, note, user.id)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}
