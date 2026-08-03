"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { requireCapability } from "@/lib/capability"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { z } from "zod"

const uploadMediaSchema = z.object({
  appointmentId: z.string().min(1),
  url: z.string().url(),
  type: z.enum(["before", "after", "during", "inspiration"])
})

export async function uploadSessionMediaAction(data: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "scheduling:appointment.edit" })

    const parsed = uploadMediaSchema.parse(data)
    
    // Check if ServiceSession exists for this appointment
    let serviceSession = await db.serviceSession.findFirst({
      where: { appointmentId: parsed.appointmentId, workspaceId: session.workspace.id }
    })
    
    if (!serviceSession) {
      // Create a dummy service session for media attachment if one doesn't exist
      const appointment = await db.appointment.findUnique({
        where: { id: parsed.appointmentId, workspaceId: session.workspace.id },
        include: { appointmentServices: true }
      })
      if (!appointment || appointment.appointmentServices.length === 0) {
        throw new Error("Cannot attach media to an appointment with no services.")
      }
      serviceSession = await db.serviceSession.create({
        data: {
          workspaceId: session.workspace.id,
          appointmentId: parsed.appointmentId,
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
        url: parsed.url,
        type: parsed.type,
        uploadedBy: session.user.id
      }
    })

    return ok(serializeClient(media))
  } catch (error: any) {
    return fail(error)
  }
}

export async function getAppointmentMediaAction(appointmentId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "scheduling:appointment.view" })

    const media = await db.mediaAttachment.findMany({
      where: { 
        workspaceId: session.workspace.id,
        session: { appointmentId }
      },
      orderBy: { createdAt: "desc" }
    })
    return ok(serializeClient(media))
  } catch (error: any) {
    return fail(error)
  }
}
