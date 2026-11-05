"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"

export type AutomationViewModel = {
  id: string
  name: string
  trigger: string
  status: "active" | "paused"
  sent: number
  conversionRate: number
  revenue: number
}

// Maps the internal technical actionType to a friendly name and trigger description
function mapActionTypeToDetails(actionType: string): { name: string, trigger: string } {
  switch (actionType) {
    case "lapsed_client":
      return { name: "Lapsed Client Re-engagement", trigger: "No visit in 90 days" }
    case "birthday_reward":
      return { name: "Birthday Reward", trigger: "7 days before birthday" }
    case "post_visit_thank_you":
      return { name: "Post-Visit Thank You", trigger: "24 hours after visit" }
    default:
      return { 
        name: actionType.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '), 
        trigger: "Custom trigger" 
      }
  }
}

export async function getAutomations(): Promise<AutomationViewModel[]> {
  const session = await loadSession()
  const workspaceId = session.workspace.id

  const policies = await db.automationPolicy.findMany({
    where: { workspaceId },
    orderBy: { createdAt: "desc" }
  })

  return policies.map(policy => {
    const details = mapActionTypeToDetails(policy.actionType)
    
    // Calculate a pseudo conversion rate based on success/failure for the view
    const totalRuns = policy.successCount + policy.failureCount
    const conversionRate = totalRuns > 0 
      ? (policy.successCount / totalRuns) * 100 
      : 0

    return {
      id: policy.id,
      name: details.name,
      trigger: details.trigger,
      status: policy.currentLevel >= 2 ? "active" : "paused",
      sent: totalRuns,
      conversionRate,
      revenue: policy.successCount * 50 // Rough estimation for MVP UI
    }
  })
}

export async function toggleAutomationStatus(id: string, newStatus: "active" | "paused"): Promise<void> {
  const session = await loadSession()
  const workspaceId = session.workspace.id
  
  const currentLevel = newStatus === "active" ? 3 : 0 // 3 = AutoExecute, 0 = Inform

  await db.automationPolicy.update({
    where: { id, workspaceId },
    data: { currentLevel }
  })
}
