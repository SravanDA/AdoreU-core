"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"

import { loadSession } from "@/lib/session"
import { memoryService } from "../services/memory.service"
import { serializeClient } from "@/lib/serialize"
import { requireCapability } from "@/lib/capability"
import { createMemorySchema } from "../validators/customer.validators"

export async function addCustomerMemoryAction(input: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:customer.edit" })
    
    const parsed = createMemorySchema.parse(input)
    
    return ok(serializeClient(await memoryService.addMemory(session.workspace.id, {
      ...parsed,
      title: parsed.title || "",
      createdBy: session.user.id
    })))
  } catch (e) { return fail(e) }
}

export async function getCustomerMemoriesAction(customerId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:customer.view" })
    return ok(serializeClient(await memoryService.getMemories(session.workspace.id, customerId)))
  } catch (e) { return fail(e) }
}

export async function archiveCustomerMemoryAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:customer.edit" })
    return ok(serializeClient(await memoryService.archiveMemory(session.workspace.id, id)))
  } catch (e) { return fail(e) }
}
