import { db } from "@/lib/db"
import { EventTypes, publishEvent } from "@/lib/events"
import { pinService } from "./pin.service"
import { resolveCapability } from "@/lib/capability"
import { randomBytes } from "crypto"

export const approvalService = {
  async grantApproval(workspaceId: string, requestedBy: string, action: string, approverId: string, approverPin: string, approvalChainId?: string) {
    // 1. Verify PIN
    await pinService.verifyPin(workspaceId, approverId, approverPin)

    // 2. Check if Approver has the required capability
    const hasCapability = await resolveCapability({
      workspaceId,
      userId: approverId,
      capabilityCode: action,
    })

    if (!hasCapability) {
      throw new Error("Approver does not have the required permission.")
    }

    if (requestedBy === approverId) {
      // Logic constraint: If they had the permission, they wouldn't need approval. 
      // If they are asking for approval from themselves, it means they don't have it.
      throw new Error("Cannot approve your own request.")
    }

    // 3. Generate short-lived token
    const token = randomBytes(16).toString("hex")
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes (Extended from 60s per Phase 10)

    const approval = await db.approvalToken.create({
      data: {
        id: token,
        workspaceId,
        action,
        requestedBy,
        approvedBy: approverId,
        approvalChainId,
        expiresAt,
      },
    })

    await publishEvent({
      type: EventTypes.APPROVAL_GRANTED,
      workspaceId,
      entityType: "approval",
      entityId: token,
      performedBy: approverId,
      payload: { action, requestedBy },
    })

    return { token }
  },

  async consumeApproval(workspaceId: string, token: string, action: string) {
    const approval = await db.approvalToken.findUnique({
      where: { id: token },
    })

    if (!approval) throw new Error("Invalid approval token.")
    if (approval.workspaceId !== workspaceId) throw new Error("Token mismatch.")
    if (approval.action !== action) throw new Error(`Token is for a different action (${approval.action}).`)
    if (approval.status !== "active") throw new Error(`Approval is already ${approval.status}.`)
    if (approval.expiresAt < new Date()) {
      await db.approvalToken.update({ where: { id: token }, data: { status: "expired" } })
      throw new Error("Approval has expired.")
    }

    // Mark used
    await db.approvalToken.update({
      where: { id: token },
      data: { status: "used" },
    })

    await publishEvent({
      type: EventTypes.APPROVAL_USED,
      workspaceId,
      entityType: "approval",
      entityId: token,
      performedBy: approval.requestedBy,
      payload: { action, approvedBy: approval.approvedBy },
    })

    return approval
  }
}
