"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { serializeClient } from "@/lib/serialize"

export async function listNotificationsAction() {
  try {
    const session = await loadSession()
    const notifications = await db.notification.findMany({
      where: {
        workspaceId: session.workspace.id,
        userId: session.user.id,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    })
    return ok(serializeClient(notifications))
  } catch (e) {
    return fail(e)
  }
}

export async function markNotificationReadAction(notificationId: string) {
  try {
    const session = await loadSession()
    await db.notification.update({
      where: {
        id: notificationId,
        workspaceId: session.workspace.id,
        userId: session.user.id,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    })
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}

export async function markAllNotificationsReadAction() {
  try {
    const session = await loadSession()
    await db.notification.updateMany({
      where: {
        workspaceId: session.workspace.id,
        userId: session.user.id,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    })
    return ok(true)
  } catch (e) {
    return fail(e)
  }
}
