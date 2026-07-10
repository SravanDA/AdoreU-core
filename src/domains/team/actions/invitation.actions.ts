"use server"

import { formatError } from "@/lib/errors"

import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { invitationService } from "../services/invitation.service"
import { revalidatePath } from "next/cache"
import { ok, fail } from "@/lib/utils"
import { serializeClient } from "@/lib/serialize"

export async function listPendingInvitationsAction() {
  try {
    const session = await loadSession()
    // Anyone who can view staff can view pending invites
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "staff:view" })
    
    const invites = await invitationService.listPendingInvitations(session.workspace.id)
    return ok(serializeClient(invites))
  } catch (error) {
    return fail(formatError(error))
  }
}

export async function inviteStaffAction(email: string, roleId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:invite_staff" })
    
    const invite = await invitationService.inviteStaff(session.workspace.id, email, roleId, session.user.id)
    revalidatePath("/operations")
    return ok(serializeClient(invite))
  } catch (error) {
    return fail(formatError(error))
  }
}

export async function revokeInvitationAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:manage" })
    
    const invite = await invitationService.revokeInvitation(session.workspace.id, id, session.user.id)
    revalidatePath("/operations")
    return ok(serializeClient(invite))
  } catch (error) {
    return fail(formatError(error))
  }
}
