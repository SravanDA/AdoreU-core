"use server"

import { revalidatePath } from "next/cache"
import { serializeClient } from "@/lib/serialize"
import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { waitlistService } from "../services/waitlist.service"
import { createWaitlistEntrySchema } from "../types/waitlist.types"

export async function addWaitlistEntryAction(input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "scheduling:appointment.create" })
    
    const parsed = createWaitlistEntrySchema.parse(input)
    const result = await waitlistService.addEntry(session.workspace.id, parsed)
    
    revalidatePath("/calendar")
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}

export async function listActiveWaitlistEntriesAction(dateStr?: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "scheduling:appointment.view" })
    
    const date = dateStr ? new Date(dateStr) : undefined
    const result = await waitlistService.listActiveEntries(session.workspace.id, date)
    
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}

export async function fulfillWaitlistEntryAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "scheduling:appointment.edit" })
    
    const result = await waitlistService.updateStatus(session.workspace.id, id, "fulfilled")
    
    revalidatePath("/calendar")
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}

export async function cancelWaitlistEntryAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "scheduling:appointment.edit" })
    
    const result = await waitlistService.updateStatus(session.workspace.id, id, "cancelled")
    
    revalidatePath("/calendar")
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}

import { WaitlistMatchingService } from "../services/waitlist-matching.service"

export async function findWaitlistMatchesAction(slot: { date: Date, time: string, staffId: string, serviceId?: string }) {
  try {
    const session = await loadSession()
    const matches = await WaitlistMatchingService.findMatchesForSlot(session.workspace.id, slot)
    return ok(serializeClient(matches))
  } catch (error: any) {
    return fail(error.message)
  }
}
