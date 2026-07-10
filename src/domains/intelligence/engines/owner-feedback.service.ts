// AdoreU — Owner Feedback Service
// Track B: Captures owner responses to AI recommendations and uses context fingerprinting to learn preferences

import { db } from "@/lib/db"

export interface OwnerFeedbackInput {
  workspaceId: string
  actionId: string
  decisionCode: string
  response: "approved" | "rejected" | "modified" | "ignored"
  modifiedPayload?: any
  feedbackNote?: string
  contextFingerprint: string
}

export const ownerFeedbackService = {
  /**
   * Records how the owner interacted with an AI proposal.
   */
  async recordFeedback(input: OwnerFeedbackInput) {
    await db.ownerFeedback.create({
      data: {
        workspaceId: input.workspaceId,
        actionId: input.actionId,
        decisionCode: input.decisionCode,
        response: input.response,
        modifiedPayload: input.modifiedPayload,
        feedbackNote: input.feedbackNote,
        context: { fingerprint: input.contextFingerprint } // Store fingerprint as JSON context
      }
    })

    // Learning Loop: Update Trust Levels dynamically
    await this.evaluateTrustAdjustment(input.workspaceId, input.decisionCode, input.contextFingerprint)
  },

  /**
   * Evaluates if we have enough consistent feedback to promote or demote the AI's trust level
   * for this specific context fingerprint.
   */
  async evaluateTrustAdjustment(workspaceId: string, decisionCode: string, contextFingerprint: string) {
    // Get last 5 feedbacks for this exact context
    const recentFeedback = await db.ownerFeedback.findMany({
      where: { 
        workspaceId, 
        decisionCode,
        context: { path: ["fingerprint"], equals: contextFingerprint }
      },
      orderBy: { createdAt: "desc" },
      take: 5
    })

    if (recentFeedback.length < 3) return

    const approvedCount = recentFeedback.filter(f => f.response === "approved").length
    const rejectedCount = recentFeedback.filter(f => f.response === "rejected" || f.response === "ignored").length

    // If owner consistently rejects in this context, demote to INFORM (Level 0/1)
    if (rejectedCount >= 3) {
      await db.automationPolicy.upsert({
        where: {
          workspaceId_actionType: { workspaceId, actionType: decisionCode }
        },
        update: {
          trustLevel: 1, // Demote
          confidenceThreshold: 95 // Require extreme confidence to even show it
        },
        create: {
          workspaceId,
          actionType: decisionCode,
          trustLevel: 1,
          confidenceThreshold: 95,
          requireApproval: true,
          requireNotification: true
        }
      })
      console.log(`[Learning System] Demoted trust for ${decisionCode} in context ${contextFingerprint}`)
    }

    // If owner consistently approves in this context, promote towards AUTO-EXECUTE (Level 3/4)
    if (approvedCount >= 4) {
      const existingPolicy = await db.automationPolicy.findUnique({
        where: { workspaceId_actionType: { workspaceId, actionType: decisionCode } }
      })

      const newTrustLevel = Math.min(4, (existingPolicy?.trustLevel || 1) + 1)

      await db.automationPolicy.upsert({
        where: {
          workspaceId_actionType: { workspaceId, actionType: decisionCode }
        },
        update: {
          trustLevel: newTrustLevel,
          confidenceThreshold: Math.max(50, (existingPolicy?.confidenceThreshold || 80) - 5)
        },
        create: {
          workspaceId,
          actionType: decisionCode,
          trustLevel: newTrustLevel,
          confidenceThreshold: 75,
          requireApproval: newTrustLevel < 4,
          requireNotification: true
        }
      })
      console.log(`[Learning System] Promoted trust for ${decisionCode} in context ${contextFingerprint} to Level ${newTrustLevel}`)
    }
  }
}
