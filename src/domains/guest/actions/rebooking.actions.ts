"use server"

import { loadSession } from "@/lib/session"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { rebookingService } from "../services/rebooking.service"

export async function getRebookingOpportunityAction(customerId: string) {
  try {
    const session = await loadSession()
    const opp = await rebookingService.getRebookingOpportunity(session.workspace.id, customerId)
    return ok(serializeClient(opp))
  } catch (e: any) {
    return fail(e)
  }
}

export async function getOverdueRecallClientsAction(minDaysOverdue: number = 7) {
  try {
    const session = await loadSession()
    const clients = await rebookingService.listOverdueRecallClients(session.workspace.id, minDaysOverdue)
    return ok(serializeClient(clients))
  } catch (e: any) {
    return fail(e)
  }
}
