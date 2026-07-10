"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { publishEvent } from "@/lib/events"

export async function createConsultationAction(data: {
  customerId: string
  templateId?: string
  budgetRangeMin?: number
  budgetRangeMax?: number
  timeAvailableMinutes?: number
  desiredOutcomeDomain?: string
  desiredOutcomeType?: string
  desiredOutcomeDescription?: string
}) {
  try {
    const session = await loadSession()

    const consultation = await db.consultation.create({
      data: {
        workspaceId: session.workspace.id,
        customerId: data.customerId,
        templateId: data.templateId,
        staffId: session.user.id, // For now, the user creating it
        status: "draft",
        budgetRangeMin: data.budgetRangeMin,
        budgetRangeMax: data.budgetRangeMax,
        timeAvailableMinutes: data.timeAvailableMinutes,
        desiredOutcomeDomain: data.desiredOutcomeDomain as any,
        desiredOutcomeType: data.desiredOutcomeType as any,
        desiredOutcomeDescription: data.desiredOutcomeDescription,
      }
    })

    return { success: true, data: consultation }
  } catch (error: any) {
    console.error("[CreateConsultation] Error:", error)
    return { success: false, error: error.message || "Failed to create consultation" }
  }
}

export async function completeConsultationAction(consultationId: string, data: {
  recommendedServiceIds: string[]
  expectedCost?: number
  expectedDuration?: number
}) {
  try {
    const session = await loadSession()

    // Create Service Paths for Recommendations
    if (data.recommendedServiceIds.length > 0) {
      await db.consultationServicePath.createMany({
        data: data.recommendedServiceIds.map(serviceId => ({
          consultationId,
          serviceId,
          pathType: "recommended"
        }))
      })
    }

    const consultation = await db.consultation.update({
      where: { id: consultationId, workspaceId: session.workspace.id },
      data: {
        status: "completed",
        expectedCost: data.expectedCost,
        expectedDuration: data.expectedDuration,
      }
    })

    await publishEvent({
      type: "consultation.completed",
      workspaceId: session.workspace.id,
      entityType: "consultation",
      entityId: consultationId,
      performedBy: session.user.id,
      payload: { customerId: consultation.customerId }
    })

    return { success: true, data: consultation }
  } catch (error: any) {
    console.error("[CompleteConsultation] Error:", error)
    return { success: false, error: error.message || "Failed to complete consultation" }
  }
}

export async function getConsultationsAction(customerId: string) {
  try {
    const session = await loadSession()
    
    const consultations = await db.consultation.findMany({
      where: { workspaceId: session.workspace.id, customerId },
      include: {
        servicePaths: {
          include: { service: { select: { id: true, name: true } } }
        },
        template: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: "desc" }
    })

    return { success: true, data: consultations }
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to get consultations" }
  }
}
