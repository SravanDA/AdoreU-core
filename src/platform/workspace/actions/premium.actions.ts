"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { revalidatePath } from "next/cache"
import { isFeatureEnabled } from "@/lib/feature-flags"

export async function getPremiumFeaturesAction() {
  try {
    const session = await loadSession()
    
    let settings = await db.workspaceSettings.findUnique({
      where: { workspaceId: session.workspace.id }
    })

    if (!settings) {
      settings = await db.workspaceSettings.create({
        data: { workspaceId: session.workspace.id }
      })
    }

    const liveFloorEnabled = await isFeatureEnabled(session.workspace.id, "live_floor_intelligence")
    const revenuePulseEnabled = await isFeatureEnabled(session.workspace.id, "revenue_pulse")

    return { 
      success: true, 
      data: { 
        smartCartEnabled: settings.smartCartEnabled,
        advancedDraftEnabled: settings.advancedDraftEnabled,
        liveFloorIntelligenceEnabled: liveFloorEnabled,
        revenuePulseEnabled: revenuePulseEnabled
      } 
    }
  } catch (error: any) {
    console.error("GET PREMIUM FEATURES ERROR:", error)
    return { success: false, error: error.message }
  }
}

export async function toggleSmartCartAction(enabled: boolean) {
  try {
    const session = await loadSession()
    // Require admin level permissions
    await requireCapability({ 
      workspaceId: session.workspace.id, 
      userId: session.user.id, 
      capabilityCode: "settings:workspace.manage" 
    })

    await db.workspaceSettings.upsert({
      where: { workspaceId: session.workspace.id },
      create: {
        workspaceId: session.workspace.id,
        smartCartEnabled: enabled
      },
      update: {
        smartCartEnabled: enabled
      }
    })

    revalidatePath("/settings")
    return { success: true }
  } catch (error: any) {
    console.error("TOGGLE SMART CART ERROR:", error)
    return { success: false, error: error.message }
  }
}

export async function toggleContinuityAction(enabled: boolean) {
  try {
    const session = await loadSession()
    // Require admin level permissions
    await requireCapability({ 
      workspaceId: session.workspace.id, 
      userId: session.user.id, 
      capabilityCode: "settings:workspace.manage" 
    })

    await db.workspaceSettings.upsert({
      where: { workspaceId: session.workspace.id },
      create: {
        workspaceId: session.workspace.id,
        advancedDraftEnabled: enabled
      },
      update: {
        advancedDraftEnabled: enabled
      }
    })

    revalidatePath("/settings")
    return { success: true }
  } catch (error: any) {
    console.error("TOGGLE CONTINUITY ERROR:", error)
    return { success: false, error: error.message }
  }
}

export async function toggleLiveFloorIntelligenceAction(enabled: boolean) {
  try {
    const session = await loadSession()
    await requireCapability({ 
      workspaceId: session.workspace.id, 
      userId: session.user.id, 
      capabilityCode: "settings:workspace.manage" 
    })

    if (enabled) {
      const existing = await db.featureFlag.findFirst({
        where: { workspaceId: session.workspace.id, key: "live_floor_intelligence" }
      })
      if (existing) {
        await db.featureFlag.update({
          where: { id: existing.id },
          data: { enabled: true }
        })
      } else {
        await db.featureFlag.create({
          data: {
            workspaceId: session.workspace.id,
            key: "live_floor_intelligence",
            enabled: true,
            description: "Live Floor Intelligence Add-on"
          }
        })
      }
    } else {
      await db.featureFlag.updateMany({
        where: { workspaceId: session.workspace.id, key: "live_floor_intelligence" },
        data: { enabled: false }
      })
    }

    revalidatePath("/settings")
    revalidatePath("/calendar")
    return { success: true }
  } catch (error: any) {
    console.error("TOGGLE LIVE FLOOR INTELLIGENCE ERROR:", error)
    return { success: false, error: error.message }
  }
}

export async function toggleRevenuePulseAction(enabled: boolean) {
  try {
    const session = await loadSession()
    await requireCapability({ 
      workspaceId: session.workspace.id, 
      userId: session.user.id, 
      capabilityCode: "settings:workspace.manage" 
    })

    if (enabled) {
      const existing = await db.featureFlag.findFirst({
        where: { workspaceId: session.workspace.id, key: "revenue_pulse" }
      })
      if (existing) {
        await db.featureFlag.update({
          where: { id: existing.id },
          data: { enabled: true }
        })
      } else {
        await db.featureFlag.create({
          data: {
            workspaceId: session.workspace.id,
            key: "revenue_pulse",
            enabled: true,
            description: "Revenue Pulse Add-on"
          }
        })
      }
    } else {
      await db.featureFlag.updateMany({
        where: { workspaceId: session.workspace.id, key: "revenue_pulse" },
        data: { enabled: false }
      })
    }

    revalidatePath("/settings")
    revalidatePath("/calendar")
    return { success: true }
  } catch (error: any) {
    console.error("TOGGLE REVENUE PULSE ERROR:", error)
    return { success: false, error: error.message }
  }
}
