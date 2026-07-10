"use server"

import { formatError } from "@/lib/errors"

import { loadSession } from "@/lib/session"
import { pinService } from "../services/pin.service"
import { ok, fail } from "@/lib/utils"
import { serializeClient } from "@/lib/serialize"

export async function setupPinAction(pin: string) {
  try {
    const session = await loadSession()
    const result = await pinService.setupPin(session.workspace.id, session.user.id, pin)
    return ok(serializeClient(result))
  } catch (error) {
    return fail(formatError(error))
  }
}

export async function verifyPinAction(teamMemberId: string, pin: string) {
  try {
    // Note: Pin verification might be called from a shared device where the session belongs to a "Device Session"
    // For now, we assume there is at least an active workspace session loaded by the primary owner
    const session = await loadSession()
    
    // It verifies against the selected team member
    const result = await pinService.verifyPin(session.workspace.id, teamMemberId, pin)
    
    // In a real app, successful verification on a shared device would issue a JWT 
    // or set a session cookie for `result.userId` scoped to the current browser tab.
    
    return ok(serializeClient(result))
  } catch (error) {
    return fail(formatError(error))
  }
}
