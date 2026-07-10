"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"

export async function uploadSessionMediaAction(data: {
  appointmentId: string
  url: string
  type: "before" | "after" | "during" | "inspiration"
}) {
  try {
    const session = await loadSession()
    
    // Check if ServiceSession exists for this appointment
    let serviceSession = await db.serviceSession.findFirst({
      where: { appointmentId: data.appointmentId, workspaceId: session.workspace.id }
    })
    
    if (!serviceSession) {
      // Create a dummy service session for media attachment if one doesn't exist
      const appointment = await db.appointment.findUnique({
        where: { id: data.appointmentId, workspaceId: session.workspace.id },
        include: { appointmentServices: true }
      })
      if (!appointment || appointment.appointmentServices.length === 0) {
        throw new Error("Cannot attach media to an appointment with no services.")
      }
      serviceSession = await db.serviceSession.create({
        data: {
          workspaceId: session.workspace.id,
          appointmentId: data.appointmentId,
          customerId: appointment.customerId!,
          appointmentServiceId: appointment.appointmentServices[0].id,
          currentState: "completed",
        }
      })
    }

    const media = await db.mediaAttachment.create({
      data: {
        workspaceId: session.workspace.id,
        serviceSessionId: serviceSession.id,
        url: data.url,
        type: data.type,
        uploadedBy: session.user.id
      }
    })

    return { success: true, data: media }
  } catch (error: any) {
    console.error("[UploadMedia] Error:", error)
    return { success: false, error: error.message || "Failed to upload media" }
  }
}

export async function getAppointmentMediaAction(appointmentId: string) {
  try {
    const session = await loadSession()
    const media = await db.mediaAttachment.findMany({
      where: { 
        workspaceId: session.workspace.id,
        session: { appointmentId }
      },
      orderBy: { createdAt: "desc" }
    })
    return { success: true, data: media }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to get media" }
  }
}
