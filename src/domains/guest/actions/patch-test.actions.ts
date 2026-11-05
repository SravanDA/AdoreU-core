"use server"

import { loadSession } from "@/lib/session"
import { ok, fail } from "@/lib/action-result"
import { requireCapability } from "@/lib/capability"
import { serializeClient } from "@/lib/serialize"
import { patchTestService, type RecordPatchTestInput } from "../services/patch-test.service"

export async function getPatchTestStatusAction(customerId: string) {
  try {
    const session = await loadSession()
    const status = await patchTestService.getStatus(session.workspace.id, customerId)
    return ok(serializeClient(status))
  } catch (e: any) {
    return fail(e)
  }
}

export async function recordPatchTestAction(input: {
  customerId: string
  serviceCategory?: string
  productUsed: string
  result: "negative" | "positive" | "pending"
  notes?: string
}) {
  try {
    const session = await loadSession()
    await requireCapability({
      workspaceId: session.workspace.id,
      userId: session.user.id,
      capabilityCode: "guest:notes.create"
    })

    const record = await patchTestService.recordTest(session.workspace.id, {
      ...input,
      performedBy: session.user.id
    })

    return ok(serializeClient(record))
  } catch (e: any) {
    return fail(e)
  }
}
