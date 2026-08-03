"use server"

import { formatError } from "@/lib/errors"

import { loadSession } from "@/lib/session"
import { inboxService, CreateInboxItemInput } from "../services/inbox.service"
import { ok, fail } from "@/lib/utils"
import { ItemStatus } from "@prisma/client"
import { serializeClient } from "@/lib/serialize"
import { requireCapability } from "@/lib/capability"

export async function listInboxItemsAction(queue?: string, status?: ItemStatus) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "intelligence:inbox.view" })
    const items = await inboxService.listItems(session.workspace.id, queue, status)
    return ok(serializeClient(items))
  } catch (error) {
    return fail(formatError(error))
  }
}

export async function createInboxItemAction(input: CreateInboxItemInput) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "intelligence:inbox.edit" })
    const item = await inboxService.createItem(session.workspace.id, input, session.user.id)
    return ok(serializeClient(item))
  } catch (error) {
    return fail(formatError(error))
  }
}

export async function claimInboxItemAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "intelligence:inbox.edit" })
    const item = await inboxService.claimItem(session.workspace.id, id, session.user.id)
    return ok(serializeClient(item))
  } catch (error) {
    return fail(formatError(error))
  }
}

export async function resolveInboxItemAction(id: string, resolutionData?: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "intelligence:inbox.edit" })
    const item = await inboxService.resolveItem(session.workspace.id, id, session.user.id, resolutionData)
    return ok(serializeClient(item))
  } catch (error) {
    return fail(formatError(error))
  }
}

export async function dismissInboxItemAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "intelligence:inbox.edit" })
    const item = await inboxService.dismissItem(session.workspace.id, id, session.user.id)
    return ok(serializeClient(item))
  } catch (error) {
    return fail(formatError(error))
  }
}
