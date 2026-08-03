"use server"

import { db } from "@/lib/db"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { z } from "zod"

const submitFeedbackSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional()
})

export async function submitFeedbackAction(appointmentId: string, data: any) {
  try {
    const parsed = submitFeedbackSchema.parse(data)
    
    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { customer: true }
    })

    if (!appointment) throw new Error("Appointment not found")

    // Check if feedback already exists
    const existing = await db.feedback.findFirst({
      where: { appointmentId }
    })

    if (existing) {
      throw new Error("Feedback already submitted for this appointment")
    }

    const feedback = await db.feedback.create({
      data: {
        workspaceId: appointment.workspaceId,
        customerId: appointment.customerId!,
        appointmentId,
        rating: parsed.rating,
        comment: parsed.comment,
        sentiment: parsed.rating >= 4 ? "positive" : parsed.rating === 3 ? "neutral" : "negative",
        status: "pending"
      }
    })

    return ok(serializeClient(feedback))
  } catch (error: any) {
    return fail(error)
  }
}
