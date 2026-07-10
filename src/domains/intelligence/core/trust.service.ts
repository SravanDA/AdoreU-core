import { db } from "@/lib/db"

/**
 * The V6 Outcome Trust Architecture Core Engine.
 * This service calculates the actual impact of an action, compares it to the expected impact,
 * and promotes or demotes the Automation Policy's Trust Level.
 */

// Trust Level Definitions
export const TRUST_LEVELS = {
  INFORM: 0,
  RECOMMEND: 1,
  PREPARE: 2,
  AUTO_EXECUTE: 3,
  ESCALATE: 4,
}

export async function adjustTrustLevel(workspaceId: string, actionType: string, contextFingerprint?: string) {
  // 1. Fetch the last 50 outcomes for this action type in this workspace
  const outcomes = await db.aIDecisionLog.findMany({
    where: {
      workspaceId,
      actionType,
      outcomeSuccess: { not: null },
      ...(contextFingerprint ? { contextFingerprint } : {})
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  if (outcomes.length === 0) return

  const successfulOutcomes = outcomes.filter(o => o.outcomeSuccess).length
  const failedOutcomes = outcomes.length - successfulOutcomes

  // Calculate moving average confidence (basic implementation)
  const confidenceScore = (successfulOutcomes / outcomes.length) * 100

  // 2. Fetch the current policy
  const policy = await db.automationPolicy.findUnique({
    where: {
      workspaceId_actionType: {
        workspaceId,
        actionType,
      },
    },
  })

  if (!policy) return

  let newLevel = policy.currentLevel

  // 3. Learning Loop Rules
  // If confidence is > 95% and we have at least 10 data points, promote to Auto-Execute
  if (confidenceScore >= 95 && outcomes.length >= 10 && newLevel === TRUST_LEVELS.PREPARE) {
    newLevel = TRUST_LEVELS.AUTO_EXECUTE
  }
  
  // Circuit Breaker Rule
  // If 2 consecutive failures occurred recently, drop confidence and demote
  let consecutiveFailures = 0
  for (const outcome of outcomes) {
    if (!outcome.outcomeSuccess) consecutiveFailures++
    else break
  }

  if (consecutiveFailures >= 2 && newLevel >= TRUST_LEVELS.PREPARE) {
    newLevel = TRUST_LEVELS.ESCALATE // Instantly trip the circuit breaker back to manual escalation
    // We would also emit an alert event here for the owner
  }

  // 4. Commit the new Trust Policy
  await db.automationPolicy.update({
    where: { id: policy.id },
    data: {
      confidenceScore,
      currentLevel: newLevel,
      successCount: policy.successCount + successfulOutcomes,
      failureCount: policy.failureCount + failedOutcomes,
    },
  })

  return {
    actionType,
    previousLevel: policy.currentLevel,
    newLevel,
    confidenceScore,
    promoted: newLevel > policy.currentLevel,
    demoted: newLevel < policy.currentLevel,
  }
}

/**
 * Run by the nightly CRON.
 * Measures if an action taken 7 days ago was successful.
 */
export async function measureActionOutcome(decisionId: string, outcomeSuccess: boolean, outcomeImpact?: number) {
  const outcome = await db.aIDecisionLog.update({
    where: { id: decisionId },
    data: {
      outcomeSuccess,
      outcomeImpact,
      measuredAt: new Date(),
    },
  })

  // Trigger the Learning Loop to recalculate trust
  await adjustTrustLevel(outcome.workspaceId, outcome.actionType, outcome.contextFingerprint || undefined)

  return outcome
}
