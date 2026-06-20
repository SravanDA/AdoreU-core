"use server"

import { loadSession } from "@/lib/session"
import { settlementService } from "../services/settlement.service"

export async function previewDailySettlement(dateStr: string) {
  const { workspace } = await loadSession()
  return settlementService.previewDailySettlement(workspace.id, new Date(dateStr))
}

export async function closeOutDay(dateStr: string, actualCash: number, note?: string) {
  const { workspace, user } = await loadSession()
  return settlementService.closeOutDay(workspace.id, new Date(dateStr), actualCash, note, user.id)
}
