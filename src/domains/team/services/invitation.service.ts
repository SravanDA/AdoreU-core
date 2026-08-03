import { logger } from "@/lib/logger"
import { db } from "@/lib/db"
import { EventTypes, publishEvent } from "@/lib/events"
import { randomBytes } from "crypto"

export const invitationService = {
  async listPendingInvitations(workspaceId: string) {
    return db.workspaceInvitation.findMany({
      where: { workspaceId, status: "pending" },
      include: { role: true },
      orderBy: { createdAt: "desc" },
    })
  },

  async inviteStaff(workspaceId: string, email: string, roleId: string, performedBy: string) {
    const existingMember = await db.teamMember.findFirst({
      where: { workspaceId, email, deletedAt: null },
    })

    if (existingMember) {
      throw new Error("Staff member already exists in this workspace.")
    }

    const token = randomBytes(32).toString("hex")
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7) // 7 days

    const invitation = await db.workspaceInvitation.create({
      data: {
        workspaceId,
        email,
        roleId,
        token,
        status: "pending",
        invitedBy: performedBy,
        expiresAt,
      },
    })

    await publishEvent({
      type: EventTypes.STAFF_INVITED,
      workspaceId,
      entityType: "invitation",
      entityId: invitation.id,
      performedBy,
      payload: { email, roleId, expiresAt },
    })

    // In a real app, we would trigger an email provider here (e.g., Resend, Sendgrid)
    // logger.info(`Sending invitation email to ${email} with token ${token}`)

    return invitation
  },

  async revokeInvitation(workspaceId: string, id: string, performedBy: string) {
    const invitation = await db.workspaceInvitation.update({
      where: { id, workspaceId },
      data: { status: "revoked" },
    })

    await publishEvent({
      type: EventTypes.INVITATION_REVOKED,
      workspaceId,
      entityType: "invitation",
      entityId: id,
      performedBy,
      payload: { email: invitation.email },
    })

    return invitation
  },

  async acceptInvitation(token: string, userId: string) {
    const invitation = await db.workspaceInvitation.findUnique({
      where: { token },
      include: { role: true },
    })

    if (!invitation) throw new Error("Invalid invitation token.")
    if (invitation.status !== "pending") throw new Error(`Invitation is already ${invitation.status}.`)
    if (invitation.expiresAt < new Date()) {
      await db.workspaceInvitation.update({ where: { id: invitation.id }, data: { status: "expired" } })
      throw new Error("Invitation has expired.")
    }

    // 1. Create membership
    // 2. Create team member profile
    // 3. Mark invite accepted
    return db.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: userId } })
      if (!user) throw new Error("User not found.")

      const membership = await tx.userWorkspaceMembership.create({
        data: {
          userId,
          workspaceId: invitation.workspaceId,
          roleId: invitation.roleId,
          status: "active",
        },
      })

      const teamMember = await tx.teamMember.create({
        data: {
          workspaceId: invitation.workspaceId,
          userId,
          email: invitation.email,
          fullName: user.fullName || "New Staff Member",
          roleId: invitation.roleId,
          roleLegacy: "professional", // Base system enum, real access governed by membership
          status: "active",
        },
      })

      const updatedInvite = await tx.workspaceInvitation.update({
        where: { id: invitation.id },
        data: { status: "accepted" },
      })

      await publishEvent({
        type: EventTypes.INVITATION_ACCEPTED,
        workspaceId: invitation.workspaceId,
        entityType: "invitation",
        entityId: invitation.id,
        performedBy: userId,
        payload: { userId, membershipId: membership.id, teamMemberId: teamMember.id },
      })

      return updatedInvite
    })
  },
}
