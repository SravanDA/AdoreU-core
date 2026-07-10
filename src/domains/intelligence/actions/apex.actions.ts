"use server"

import { intelligencePipelineService } from "../core/intelligence-pipeline.service"
import { loadSession } from "@/lib/session"
import { unstable_cache } from "next/cache"

const getCachedPipeline = unstable_cache(
  async (workspaceId: string) => {
    return intelligencePipelineService.runPipeline(workspaceId)
  },
  ['apex-pipeline-cache'],
  { revalidate: 60 }
)

export async function getApexPipelineAction() {
  try {
    const { workspace } = await loadSession()
    
    // 1. Run the new architecture pipeline
    const pipelineData = await getCachedPipeline(workspace.id)

    // 2. Return data to UI
    return {
      success: true,
      data: {
        signals: pipelineData.signals,
        context: pipelineData.context,
        recommendations: pipelineData.recommendations
      }
    }

  } catch (error: any) {
    console.error("[APEX Pipeline] Error:", error)
    return {
      success: false,
      error: error.message || "Failed to execute APEX Pipeline"
    }
  }
}

export async function executeRecommendationAction(id: string) {
  // Mock execution
  console.log("Executing recommendation", id)
  await new Promise(r => setTimeout(r, 1000))
  return { success: true }
}
