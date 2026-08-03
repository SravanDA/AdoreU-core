import { db } from "@/lib/db"
import bcrypt from "bcrypt"
import { NotFoundError, ValidationError } from "@/lib/errors"

const SALT_ROUNDS = 10
const MAX_FAILURES = 5
const LOCKOUT_MINUTES = 5

export const staffPinService = {
  /**
   * Sets a new PIN for a staff member.
   * Pin must be exactly 4 digits.
   */
  async setPin(workspaceId: string, staffId: string, pin: string) {
    if (!/^\d{4}$/.test(pin)) {
      throw new ValidationError("PIN must be exactly 4 digits.")
    }

    const staff = await db.teamMember.findFirst({
      where: { id: staffId, workspaceId, deletedAt: null }
    })

    if (!staff) {
      throw new NotFoundError("TeamMember", staffId)
    }

    const pinHash = await bcrypt.hash(pin, SALT_ROUNDS)

    await db.teamMember.update({
      where: { id: staffId },
      data: {
        pinHash,
        pinFailures: 0,
        pinLockedUntil: null
      }
    })

    return true
  },

  /**
   * Verifies a staff member's PIN.
   * Enforces lockout if too many failed attempts.
   */
  async verifyPin(workspaceId: string, staffId: string, pin: string) {
    const staff = await db.teamMember.findFirst({
      where: { id: staffId, workspaceId, deletedAt: null }
    })

    if (!staff) {
      return { success: false, error: "Staff member not found." }
    }

    if (!staff.pinHash) {
      return { success: false, error: "No PIN is set for this staff member." }
    }

    // Check lockout
    if (staff.pinLockedUntil && staff.pinLockedUntil > new Date()) {
      const minutesRemaining = Math.ceil((staff.pinLockedUntil.getTime() - Date.now()) / 60000)
      return { success: false, error: `Account locked. Try again in ${minutesRemaining} minutes.` }
    }

    const isValid = await bcrypt.compare(pin, staff.pinHash)

    if (!isValid) {
      const newFailures = staff.pinFailures + 1
      const updateData: any = { pinFailures: newFailures }

      if (newFailures >= MAX_FAILURES) {
        updateData.pinLockedUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60000)
      }

      await db.teamMember.update({
        where: { id: staffId },
        data: updateData
      })

      if (newFailures >= MAX_FAILURES) {
        return { success: false, error: `Too many failed attempts. Account locked for ${LOCKOUT_MINUTES} minutes.` }
      }

      return { success: false, error: "Incorrect PIN." }
    }

    // Reset failures on success
    if (staff.pinFailures > 0 || staff.pinLockedUntil) {
      await db.teamMember.update({
        where: { id: staffId },
        data: {
          pinFailures: 0,
          pinLockedUntil: null
        }
      })
    }

    return { success: true, staff }
  },

  /**
   * Resets a staff member's PIN (removes it entirely).
   */
  async resetPin(workspaceId: string, staffId: string) {
    const staff = await db.teamMember.findFirst({
      where: { id: staffId, workspaceId, deletedAt: null }
    })

    if (!staff) {
      throw new NotFoundError("TeamMember", staffId)
    }

    await db.teamMember.update({
      where: { id: staffId },
      data: {
        pinHash: null,
        pinFailures: 0,
        pinLockedUntil: null
      }
    })

    return true
  }
}
