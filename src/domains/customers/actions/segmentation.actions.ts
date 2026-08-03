"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { AudienceRuleGroup, evaluateAudience } from "../services/segmentation.service"

export async function createAudienceAction(name: string, description: string | undefined, rules: AudienceRuleGroup) {
  const session = await loadSession()
  if (!session || !session.workspace) return { success: false, error: "Unauthorized" }

  try {
    const audience = await db.audienceDefinition.create({
      data: {
        workspaceId: session.workspace.id,
        name,
        description,
        type: "rule_based",
        rules: rules as any
      }
    })
    return { success: true, data: audience }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getAudiencesAction() {
  const session = await loadSession()
  if (!session || !session.workspace) return { success: false, error: "Unauthorized" }

  const audiences = await db.audienceDefinition.findMany({
    where: { workspaceId: session.workspace.id, isActive: true },
    orderBy: { createdAt: "desc" }
  })
  
  return { success: true, data: audiences }
}

export async function getAudienceByIdAction(id: string) {
  const session = await loadSession()
  if (!session || !session.workspace) return { success: false, error: "Unauthorized" }

  const audience = await db.audienceDefinition.findUnique({
    where: { id, workspaceId: session.workspace.id }
  })
  
  if (!audience) return { success: false, error: "Not found" }

  const ruleGroup = audience.rules as unknown as AudienceRuleGroup
  let customers: any[] = []
  
  if (ruleGroup) {
    customers = await evaluateAudience(session.workspace.id, ruleGroup)
  }

  return { success: true, data: { audience, customers } }
}

export async function evaluatePreviewAction(rules: AudienceRuleGroup) {
  const session = await loadSession()
  if (!session || !session.workspace) return { success: false, error: "Unauthorized" }

  try {
    const customers = await evaluateAudience(session.workspace.id, rules)
    return { success: true, data: customers }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
