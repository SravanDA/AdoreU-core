"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { revalidatePath } from "next/cache"

export async function listAssetTemplatesAction(assetType: string) {
  try {
    const session = await loadSession()
    if (!session?.workspace?.id) throw new Error("Unauthorized")

    const templates = await db.assetTemplate.findMany({
      where: { 
        workspaceId: session.workspace.id,
        assetType 
      },
      orderBy: { createdAt: 'desc' }
    })

    return { success: true, data: templates }
  } catch (error: any) {
    console.error("[listAssetTemplatesAction]", error)
    return { success: false, error: error.message }
  }
}

export async function createAssetTemplateAction(data: {
  assetType: string
  name: string
  artworkUrl: string
}) {
  try {
    const session = await loadSession()
    if (!session?.workspace?.id) throw new Error("Unauthorized")

    // Provide default empty zones since we only care about artwork right now
    const template = await db.assetTemplate.create({
      data: {
        workspaceId: session.workspace.id,
        assetType: data.assetType,
        name: data.name,
        artworkUrl: data.artworkUrl,
        zones: [],
        qrZone: {},
        textStyles: {}
      }
    })

    revalidatePath("/settings")
    return { success: true, data: template }
  } catch (error: any) {
    console.error("[createAssetTemplateAction]", error)
    return { success: false, error: error.message }
  }
}

export async function deleteAssetTemplateAction(id: string) {
  try {
    const session = await loadSession()
    if (!session?.workspace?.id) throw new Error("Unauthorized")

    await db.assetTemplate.delete({
      where: { 
        id,
        workspaceId: session.workspace.id
      }
    })

    revalidatePath("/settings")
    return { success: true }
  } catch (error: any) {
    console.error("[deleteAssetTemplateAction]", error)
    return { success: false, error: error.message }
  }
}
