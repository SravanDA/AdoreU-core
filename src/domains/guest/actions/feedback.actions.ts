"use server"

import { db } from "@/lib/db"

export async function submitFeedbackAction(appointmentId: string, data: { rating: number; comment?: string }) {
  try {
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
        rating: data.rating,
        comment: data.comment,
        sentiment: data.rating >= 4 ? "positive" : data.rating === 3 ? "neutral" : "negative",
        status: "pending"
      }
    })

    return { success: true, data: feedback }
  } catch (error: any) {
    console.error("[SubmitFeedback] Error:", error)
    return { success: false, error: error.message || "Failed to submit feedback" }
  }
}
