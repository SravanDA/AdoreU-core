"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { serializeClient } from "@/lib/serialize"

export async function getBusinessHoursAction() {
  try {
    const session = await loadSession()
    
    const [hours, settings] = await Promise.all([
      db.workingHour.findMany({
        where: { workspaceId: session.workspace.id },
        orderBy: { dayOfWeek: "asc" }
      }),
      db.workspaceSettings.findUnique({
        where: { workspaceId: session.workspace.id }
      })
    ])

    return { success: true, data: serializeClient(hours), bufferHours: settings?.calendarBufferHours ?? 2 }
  } catch (e: any) {
    return { success: false, error: e.message || "Failed to load business hours" }
  }
}

export async function updateBusinessHoursAction(hours: { dayOfWeek: number, isClosed: boolean, opensAt: string, closesAt: string }[], bufferHours?: number) {
  try {
    const session = await loadSession()
    
    // We use a transaction to update all days safely
    await db.$transaction(async (tx) => {
      for (const h of hours) {
        await tx.workingHour.upsert({
          where: {
            workspaceId_dayOfWeek: {
              workspaceId: session.workspace.id,
              dayOfWeek: h.dayOfWeek
            }
          },
          update: {
            isClosed: h.isClosed,
            opensAt: h.opensAt,
            closesAt: h.closesAt
          },
          create: {
            workspaceId: session.workspace.id,
            dayOfWeek: h.dayOfWeek,
            isClosed: h.isClosed,
            opensAt: h.opensAt,
            closesAt: h.closesAt
          }
        })
      }

      if (bufferHours !== undefined) {
        await tx.workspaceSettings.upsert({
          where: { workspaceId: session.workspace.id },
          update: { calendarBufferHours: bufferHours },
          create: { workspaceId: session.workspace.id, calendarBufferHours: bufferHours }
        })
      }
    })

    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message || "Failed to save business hours" }
  }
}
