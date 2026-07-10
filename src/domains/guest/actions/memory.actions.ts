"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"

import { loadSession } from "@/lib/session"
import { memoryService } from "../services/memory.service"
import { serializeClient } from "@/lib/serialize"

export async function addCustomerMemoryAction(input: {
  customerId: string
  category: string
  title: string
  content: string
  importance: string
}) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await memoryService.addMemory(session.workspace.id, {
      ...input,
      createdBy: session.user.id
    })))
  } catch (e) { return fail(e) }
}

export async function getCustomerMemoriesAction(customerId: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await memoryService.getMemories(session.workspace.id, customerId)))
  } catch (e) { return fail(e) }
}

export async function archiveCustomerMemoryAction(id: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await memoryService.archiveMemory(session.workspace.id, id)))
  } catch (e) { return fail(e) }
}
