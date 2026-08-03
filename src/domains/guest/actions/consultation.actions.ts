"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { publishEvent } from "@/lib/events"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { requireCapability } from "@/lib/capability"
import { z } from "zod"

const createConsultationSchema = z.object({
  customerId: z.string().min(1),
  templateId: z.string().optional(),
  budgetRangeMin: z.number().optional(),
  budgetRangeMax: z.number().optional(),
  timeAvailableMinutes: z.number().optional(),
  desiredOutcomeDomain: z.string().optional(),
  desiredOutcomeType: z.string().optional(),
  desiredOutcomeDescription: z.string().optional()
})

export async function createConsultationAction(data: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:consultation.create" })

    const parsed = createConsultationSchema.parse(data)

    const consultation = await db.consultation.create({
      data: {
        workspaceId: session.workspace.id,
        customerId: parsed.customerId,
        templateId: parsed.templateId,
        staffId: session.user.id,
        status: "draft",
        budgetRangeMin: parsed.budgetRangeMin,
        budgetRangeMax: parsed.budgetRangeMax,
        timeAvailableMinutes: parsed.timeAvailableMinutes,
        desiredOutcomeDomain: parsed.desiredOutcomeDomain as any,
        desiredOutcomeType: parsed.desiredOutcomeType as any,
        desiredOutcomeDescription: parsed.desiredOutcomeDescription,
      }
    })

    return ok(serializeClient(consultation))
  } catch (error: any) {
    return fail(error)
  }
}

const completeConsultationSchema = z.object({
  recommendedServiceIds: z.array(z.string()),
  expectedCost: z.number().optional(),
  expectedDuration: z.number().optional()
})

export async function completeConsultationAction(consultationId: string, data: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:consultation.edit" })

    const parsed = completeConsultationSchema.parse(data)

    if (parsed.recommendedServiceIds.length > 0) {
      await db.consultationServicePath.createMany({
        data: parsed.recommendedServiceIds.map(serviceId => ({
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
        expectedCost: parsed.expectedCost,
        expectedDuration: parsed.expectedDuration,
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

    return ok(serializeClient(consultation))
  } catch (error: any) {
    return fail(error)
  }
}

export async function getConsultationsAction(customerId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:consultation.view" })
    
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

    return ok(serializeClient(consultations))
  } catch (error: any) {
    return fail(error)
  }
}

export async function listAllConsultationsAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:consultation.view" })
    
    const consultations = await db.consultation.findMany({
      where: { workspaceId: session.workspace.id },
      include: {
        customer: { select: { fullName: true } },
        servicePaths: {
          include: { service: { select: { id: true, name: true } } }
        },
        template: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: "desc" }
    })

    return ok(serializeClient(consultations))
  } catch (error: any) {
    return fail(error)
  }
}
