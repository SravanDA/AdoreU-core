"use server"

import { formatError } from "@/lib/errors"

import { loadSession } from "@/lib/session"
import { approvalService } from "../services/approval.service"
import { ok, fail } from "@/lib/utils"
import { serializeClient } from "@/lib/serialize"

export async function grantApprovalAction(action: string, approverId: string, approverPin: string) {
  try {
    const session = await loadSession()
    const result = await approvalService.grantApproval(
      session.workspace.id,
      session.user.id,
      action,
      approverId,
      approverPin
    )
    return ok(serializeClient(result))
  } catch (error) {
    return fail(formatError(error))
  }
}
