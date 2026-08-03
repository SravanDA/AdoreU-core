"use server"

import { loadSession } from "@/lib/session"
import { getYieldPricing } from "../services/yield-engine.service"
import { db } from "@/lib/db"

export async function calculateYieldPriceAction(basePrice: number, slotDateStr: string) {
  try {
    const session = await loadSession()
    
    // Parse the date
    const slotDate = new Date(slotDateStr)
    
    const result = await getYieldPricing(session.workspace.id, basePrice, slotDate)
    
    return { success: true, data: result }
  } catch (error: any) {
    console.error("YIELD ENGINE ERROR:", error)
    return { success: false, error: error.message }
  }
}

export async function toggleYieldEngineAction(enabled: boolean) {
  try {
    const session = await loadSession()
    
    // Use upsert to cleanly handle the feature flag whether it exists or not
    await db.featureFlag.upsert({
      where: {
        workspaceId_key: {
          workspaceId: session.workspace.id,
          key: "yield_engine"
        }
      },
      update: {
        enabled
      },
      create: {
        workspaceId: session.workspace.id,
        key: "yield_engine",
        enabled,
        description: "Dynamic pricing for appointments based on time/demand",
      }
    })
    
    return { success: true }
  } catch (error: any) {
    console.error("TOGGLE YIELD ENGINE ERROR:", error)
    return { success: false, error: error.message }
  }
}
