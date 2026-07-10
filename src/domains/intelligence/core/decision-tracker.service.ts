import { db } from "@/lib/db"

export class DecisionTracker {
  /**
   * Records a proposed AI action.
   */
  static async recordProposal(input: {
    workspaceId: string
    actionType: string
    entityType: string
    entityId: string
    confidence: number
    reasoning: string[]
    proposedAction: Record<string, any>
  }): Promise<string> {
    const log = await db.aIDecisionLog.create({
      data: {
        workspaceId: input.workspaceId,
        decisionType: 'recommendation',
        actionType: input.actionType,
        entityType: input.entityType,
        entityId: input.entityId,
        confidence: input.confidence,
        reasoning: input.reasoning,
        proposedAction: input.proposedAction
      }
    })
    return log.id
  }

  /**
   * Records human feedback/response to a proposed action.
   */
  static async recordResponse(
    decisionId: string, 
    response: 'accepted' | 'rejected' | 'modified', 
    modifiedAction?: Record<string, any>
  ) {
    await db.aIDecisionLog.update({
      where: { id: decisionId },
      data: {
        humanResponse: response,
        modifiedAction: modifiedAction,
        executedAt: response === 'accepted' ? new Date() : null
      }
    })
  }

  /**
   * Records the measurable outcome of a decision.
   */
  static async recordOutcome(
    decisionId: string, 
    outcome: { successful: boolean; actualImpact: number }
  ) {
    await db.aIDecisionLog.update({
      where: { id: decisionId },
      data: {
        outcomeSuccess: outcome.successful,
        outcomeImpact: outcome.actualImpact,
        measuredAt: new Date()
      }
    })
  }

  /**
   * Analytics: Get acceptance rate of an action type
   */
  static async getAcceptanceRate(workspaceId: string, actionType: string): Promise<number> {
    const total = await db.aIDecisionLog.count({
      where: { workspaceId, actionType, humanResponse: { not: null } }
    })
    if (total === 0) return 0

    const accepted = await db.aIDecisionLog.count({
      where: { workspaceId, actionType, humanResponse: 'accepted' }
    })
    return (accepted / total) * 100
  }
}
