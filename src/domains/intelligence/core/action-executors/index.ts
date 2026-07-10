export type ActionExecutor = (workspaceId: string, payload: Record<string, any>) => Promise<any>

import { rebookExecutor } from "./rebook.executor"

import { recoveryMessageExecutor } from "./recovery-message.executor"
import { membershipRenewalExecutor } from "./membership-renewal.executor"
import { resourceReassignExecutor } from "./resource-reassign.executor"
import { scheduleConflictResolverExecutor } from "./calendar-conflict-resolver.executor"
import { retailRecommendationExecutor } from "./retail-recommendation.executor"
import { birthdayCelebrationExecutor } from "./birthday-celebration.executor"

export const actionExecutors: Record<string, ActionExecutor> = {
  'rebook': rebookExecutor,

  'recovery_message': recoveryMessageExecutor,
  'membership_renewal': membershipRenewalExecutor,
  'resource_reassign': resourceReassignExecutor,
  'schedule_conflict_resolve': scheduleConflictResolverExecutor,
  'retail_recommendation': retailRecommendationExecutor,
  'birthday_celebration': birthdayCelebrationExecutor,
  
  // Dummy executor for testing
  'test_action': async (workspaceId, payload) => {
    return { success: true, message: "Test action executed", payload }
  }
}

export async function routeDecisionToExecutor(workspaceId: string, decision: any) {
  let executorKey = "test_action"
  const payload: any = { ...decision.recommendedAction }

  if (decision.category === "retention" && decision.recommendedAction.type === "communication") {
    executorKey = "recovery_message"
  } else if (decision.recommendedAction.label === "Message Guest") {
    executorKey = "rebook"
  } else if (decision.category === "operations" && decision.recommendedAction.type === "schedule") {
    executorKey = "schedule_conflict_resolve"
  } else if (decision.category === "team" && decision.recommendedAction.type === "schedule") {
    executorKey = "schedule_conflict_resolve"
  }

  const executor = actionExecutors[executorKey]
  if (executor) {
    return executor(workspaceId, payload)
  }
  
  return { success: false, message: `No executor found for key: ${executorKey}` }
}
