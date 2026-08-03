"use server"

import { ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { serializeClient } from "@/lib/serialize"

export async function connectIntegrationAction(appId: string, config: any) {
  try {
    const session = await loadSession()
    const result = await db.installedApp.upsert({
      where: {
        workspaceId_appId: {
          workspaceId: session.workspace.id,
          appId: appId
        }
      },
      update: {
        config: config,
        status: "active"
      },
      create: {
        workspaceId: session.workspace.id,
        appId: appId,
        config: config,
        installedBy: session.user.id,
        status: "active"
      }
    })
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}

export async function disconnectIntegrationAction(appId: string) {
  try {
    const session = await loadSession()
    // It's safer to deactivate rather than delete, or just delete.
    // Let's delete to make it a clean slate for now.
    const result = await db.installedApp.delete({
      where: {
        workspaceId_appId: {
          workspaceId: session.workspace.id,
          appId: appId
        }
      }
    })
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}

export async function getInstalledIntegrationsAction() {
  try {
    const session = await loadSession()
    const integrations = await db.installedApp.findMany({
      where: {
        workspaceId: session.workspace.id
      }
    })
    return ok(serializeClient(integrations))
  } catch (e) {
    return fail(e)
  }
}
