"use server"

import { formatError } from "@/lib/errors"

import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { ledgerService, JournalEntryInput } from "../services/ledger.service"
import { ok, fail } from "@/lib/utils"
import { serializeClient } from "@/lib/serialize"

export async function postJournalEntryAction(input: JournalEntryInput) {
  try {
    const session = await loadSession()
    await requireCapability({ 
      workspaceId: session.workspace.id, 
      userId: session.user.id, 
      capabilityCode: "finance:post_journal" 
    })

    const entry = await ledgerService.postJournalEntry(session.workspace.id, input, session.user.id)
    return ok(serializeClient(entry))
  } catch (error) {
    return fail(formatError(error))
  }
}

export async function reverseJournalEntryAction(entryId: string, reason: string) {
  try {
    const session = await loadSession()
    await requireCapability({ 
      workspaceId: session.workspace.id, 
      userId: session.user.id, 
      capabilityCode: "finance:reverse_journal" 
    })

    const entry = await ledgerService.reverseJournalEntry(session.workspace.id, entryId, reason, session.user.id)
    return ok(serializeClient(entry))
  } catch (error) {
    return fail(formatError(error))
  }
}
