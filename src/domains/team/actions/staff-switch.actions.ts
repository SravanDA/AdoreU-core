"use server"

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { staffPinService } from "../services/staff-pin.service"
import { requireCapability } from "@/lib/capability"
import { cookies } from "next/headers"

/**
 * Returns all active team members in the workspace.
 * Used for the lock screen grid.
 */
export async function listSwitchableStaffAction() {
  const session = await loadSession()
  
  const staff = await db.teamMember.findMany({
    where: {
      workspaceId: session.workspace.id,
      status: "active",
      deletedAt: null
    },
    select: {
      id: true,
      fullName: true,
      avatarUrl: true,
      pinHash: true,
      roleId: true,
      roleLegacy: true,
      passkeys: { select: { id: true } }
    },
    orderBy: {
      sortOrder: "asc"
    }
  })

  // We don't expose the actual hash to the client, just a boolean
  return staff.map(s => ({
    id: s.id,
    fullName: s.fullName,
    avatarUrl: s.avatarUrl,
    hasPin: !!s.pinHash,
    hasPasskey: s.passkeys.length > 0,
    roleLegacy: s.roleLegacy
  }))
}

/**
 * Switches the active session to another staff member using their PIN.
 */
export async function switchToStaffAction(staffId: string, pin: string) {
  const session = await loadSession()
  
  const result = await staffPinService.verifyPin(session.workspace.id, staffId, pin)
  
  if (!result.success) {
    return { success: false, error: result.error }
  }

  // Verification passed. Set the cookie.
  const cookieStore = await cookies()
  
  // Set cookie for 24 hours. The idle lock handles shorter inactivity.
  cookieStore.set("adoreu_staff_id", staffId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 // 24 hours
  })
  
  // Clear locked state
  cookieStore.delete("adoreu_locked")

  return { success: true }
}

/**
 * Locks the screen by setting the adoreu_locked cookie.
 * The underlying session is retained, but the UI is forced into locked mode.
 */
export async function lockScreenAction() {
  const cookieStore = await cookies()
  cookieStore.set("adoreu_locked", "true", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  })
  return { success: true }
}

/**
 * Sets a PIN for a staff member.
 * Requires team management capability (or Owner).
 */
export async function setPinAction(staffId: string, pin: string) {
  const session = await loadSession()
  await requireCapability({ 
    workspaceId: session.workspace.id, 
    userId: session.user.id, 
    capabilityCode: "settings:team.manage_staff" 
  })

  try {
    await staffPinService.setPin(session.workspace.id, staffId, pin)
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to set PIN." }
  }
}

/**
 * Resets (clears) a PIN for a staff member.
 * Requires team management capability.
 */
export async function resetPinAction(staffId: string) {
  const session = await loadSession()
  await requireCapability({ 
    workspaceId: session.workspace.id, 
    userId: session.user.id, 
    capabilityCode: "settings:team.manage_staff" 
  })

  try {
    await staffPinService.resetPin(session.workspace.id, staffId)
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to reset PIN." }
  }
}
