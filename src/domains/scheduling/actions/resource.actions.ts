"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { loadSession } from "@/lib/session"
import { resourceAvailabilityService } from "../services/resource-availability.service"
import { serializeClient } from "@/lib/serialize"
import { ResourceType } from "@prisma/client"

export async function listResourcesAction(filters?: { type?: ResourceType }) {
  try {
    const session = await loadSession()
    const resources = await resourceAvailabilityService.listResources(session.workspace.id, filters)
    return ok(serializeClient(resources))
  } catch (e) {
    return fail(e)
  }
}
