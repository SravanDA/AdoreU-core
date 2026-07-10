import { db } from "@/lib/db"
import { EventTypes, publishEvent } from "@/lib/events"
import bcrypt from "bcrypt"

export const pinService = {
  async setupPin(workspaceId: string, userId: string, pin: string) {
    if (!/^\d{4}$/.test(pin)) {
      throw new Error("PIN must be exactly 4 digits")
    }

    const membership = await db.userWorkspaceMembership.findFirst({
      where: { workspaceId, userId, status: "active" },
    })

    if (!membership) throw new Error("Active membership not found.")

    const pinHash = await bcrypt.hash(pin, 10)

    await db.userWorkspaceMembership.update({
      where: { id: membership.id },
      data: { 
        pinHash,
        pinFailures: 0,
        lockedUntil: null
      },
    })

    await publishEvent({
      type: EventTypes.PIN_SETUP_COMPLETED,
      workspaceId,
      entityType: "user",
      entityId: userId,
      performedBy: userId,
      payload: {},
    })

    return { success: true }
  },

  async verifyPin(workspaceId: string, teamMemberId: string, pin: string) {
    const member = await db.teamMember.findUnique({
      where: { id: teamMemberId, workspaceId, deletedAt: null },
    })

    if (!member || !member.userId) throw new Error("Invalid team member.")

    const membership = await db.userWorkspaceMembership.findFirst({
      where: { workspaceId, userId: member.userId, status: "active" },
    })

    if (!membership || !membership.pinHash) {
      throw new Error("PIN not set up.")
    }

    if (membership.lockedUntil && membership.lockedUntil > new Date()) {
      throw new Error("Account is temporarily locked due to too many failed attempts.")
    }

    const isValid = await bcrypt.compare(pin, membership.pinHash)

    if (!isValid) {
      const failures = membership.pinFailures + 1
      const lockData = failures >= 5 ? { lockedUntil: new Date(Date.now() + 15 * 60 * 1000) } : {}
      
      await db.userWorkspaceMembership.update({
        where: { id: membership.id },
        data: { pinFailures: failures, ...lockData },
      })

      if (failures >= 5) {
        await publishEvent({
          type: EventTypes.SECURITY_LOCKOUT_TRIGGERED,
          workspaceId,
          entityType: "user",
          entityId: member.userId,
          performedBy: "system",
          payload: { reason: "Too many failed PIN attempts" },
        })
        throw new Error("Account locked for 15 minutes. Contact your manager.")
      }
      
      throw new Error("Invalid PIN")
    }

    // Success - reset failures
    if (membership.pinFailures > 0) {
      await db.userWorkspaceMembership.update({
        where: { id: membership.id },
        data: { pinFailures: 0, lockedUntil: null },
      })
    }

    return { success: true, userId: member.userId }
  }
}
