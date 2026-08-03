"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { ok, fail } from "@/lib/action-result"
import { serializeClient } from "@/lib/serialize"
import { requireCapability } from "@/lib/capability"
import { z } from "zod"

export async function listFormTemplatesAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:consultation.view" })

    const templates = await db.consultationTemplate.findMany({
      where: { workspaceId: session.workspace.id },
      orderBy: { name: "asc" }
    })

    return ok(serializeClient(templates))
  } catch (error: any) {
    return fail(error)
  }
}

const updateTemplateFieldsSchema = z.object({
  templateId: z.string().min(1),
  fields: z.array(z.any())
})

export async function updateFormTemplateFieldsAction(data: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:consultation.edit" })

    const parsed = updateTemplateFieldsSchema.parse(data)

    const updated = await db.consultationTemplate.update({
      where: { id: parsed.templateId, workspaceId: session.workspace.id },
      data: {
        fields: parsed.fields as any
      }
    })

    return ok(serializeClient(updated))
  } catch (error: any) {
    return fail(error)
  }
}
