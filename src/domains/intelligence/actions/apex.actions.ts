"use server"

import { logger } from "@/lib/logger"

import { intelligencePipelineService } from "../core/intelligence-pipeline.service"
import { loadSession } from "@/lib/session"
import { unstable_cache } from "next/cache"
import { db } from "@/lib/db"
import { requireCapability } from "@/lib/capability"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"

const getCachedPipeline = (workspaceId: string) => {
  return unstable_cache(
    async () => {
      return intelligencePipelineService.runPipeline(workspaceId)
    },
    ['apex-pipeline-cache', workspaceId],
    { revalidate: 60, tags: [`apex-pipeline-${workspaceId}`] }
  )()
}

export async function getApexPipelineAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "intelligence:dashboard.view" })
    
    // 1. Run the new architecture pipeline
    const pipelineData = await getCachedPipeline(session.workspace.id)

    // 2. Return data to UI
    return ok(serializeClient({
      signals: pipelineData.signals,
      context: pipelineData.context,
      recommendations: pipelineData.recommendations
    }))

  } catch (error: any) {
    return fail(error)
  }
}

export async function executeRecommendationAction(id: string, decisionCode?: string, payload?: any) {
  try {
    const session = await loadSession();
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "intelligence:decision.edit" })

    logger.info(`[APEX Action] Executing recommendation ${id} with code ${decisionCode}`)
    
    // Real routing mechanism for decision execution
    let redirectUrl: string | undefined;

    switch (decisionCode) {
      case 'UPSELL_MEMBERSHIP':
        logger.info('Routing to POS to upsell membership:', payload)
        redirectUrl = `/sales?tab=pos&upsell=membership`;
        break
      case 'CONTACT_CHURN_RISK':
        logger.info('Routing to customer profile for churn risk:', payload)
        redirectUrl = payload?.customerId 
          ? `/customers/${payload.customerId}?tab=interactions` 
          : `/customers`;
        break
      case 'ENABLE_SMART_DISCOUNT':
        logger.info('Routing to catalog promotions:', payload)
        redirectUrl = `/catalog?tab=services`;
        break
      default:
        logger.info(`No handler implemented for decision code: ${decisionCode}`)
        redirectUrl = `/today`;
    }

    try {
      await db.businessDecisionRecord.create({
        data: {
          workspaceId: session.workspace.id,
          sourceType: "apex_recommendation",
          sourceId: id,
          title: `Executed ${decisionCode || 'Action'}`,
          actionType: decisionCode || "UNKNOWN",
          status: "completed",
        }
      })
    } catch (e) {
      console.warn("Failed to log business decision record:", e)
    }

    // Simulate execution delay
    await new Promise(r => setTimeout(r, 600))
    return ok({ redirectUrl })
  } catch (error: any) {
    return fail(error)
  }
}
