"use server"

// AdoreU — Customer Server Actions
// Source: Engineering Constitution — Service Constitution
// Rule: Server Actions orchestrate. Services decide. Actions never contain business logic.

import { loadSession } from "@/lib/session"
import { customerService } from "../services/customer.service"
import { formatError } from "@/lib/errors"
import {
  createCustomerSchema,
  updateCustomerSchema,
  customerListFiltersSchema,
  createMemorySchema,
  createInteractionSchema,
} from "../validators/customer.validators"
import { rebookingService } from "../services/rebooking.service"
import type { CustomerListFilters } from "../types/customer.types"

// ─── Response wrapper ─────────────────────────────────────────

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

function ok<T>(data: T): ActionResult<T> {
  return { success: true, data }
}

function fail(error: unknown): ActionResult<never> {
  const formatted = formatError(error)
  return { success: false, error: formatted.message, fields: formatted.fields }
}

// ─── Actions ──────────────────────────────────────────────────

export async function listCustomersAction(filters: CustomerListFilters = {}) {
  try {
    const session = await loadSession()
    const parsed = customerListFiltersSchema.parse(filters)
    const result = await customerService.listCustomers(session.workspace.id, parsed)
    // Convert Decimal fields (lifetimeValue) to plain numbers for client serialization
    return ok(JSON.parse(JSON.stringify(result)))
  } catch (e) {
    return fail(e)
  }
}

export async function getCustomerAction(id: string) {
  try {
    const session = await loadSession()
    const customer = await customerService.getCustomer(session.workspace.id, id)
    return ok(customer)
  } catch (e) {
    return fail(e)
  }
}

export async function getCustomerProfileAction(id: string) {
  try {
    const session = await loadSession()
    const profile = await customerService.getCustomerProfile(session.workspace.id, id)
    return ok(JSON.parse(JSON.stringify(profile)))
  } catch (e) {
    return fail(e)
  }
}

export async function getCustomerContextAction(id: string) {
  try {
    const session = await loadSession()
    const context = await customerService.getCustomerContext(session.workspace.id, id)
    return ok(JSON.parse(JSON.stringify(context)))
  } catch (e) {
    return fail(e)
  }
}

export async function getCustomerTimelineAction(id: string) {
  try {
    const session = await loadSession()
    const timeline = await customerService.getTimeline(session.workspace.id, id)
    return ok(timeline)
  } catch (e) {
    return fail(e)
  }
}

export async function createCustomerAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createCustomerSchema.parse(input)
    const customer = await customerService.createCustomer(
      session.workspace.id,
      {
        ...parsed,
        email: parsed.email || undefined,
      },
      session.user.id
    )
    return ok(customer)
  } catch (e) {
    return fail(e)
  }
}

export async function updateCustomerAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = updateCustomerSchema.parse(input)
    const customer = await customerService.updateCustomer(
      session.workspace.id,
      id,
      parsed,
      session.user.id
    )
    return ok(customer)
  } catch (e) {
    return fail(e)
  }
}

export async function archiveCustomerAction(id: string) {
  try {
    const session = await loadSession()
    await customerService.archiveCustomer(session.workspace.id, id, session.user.id)
    return ok({ id })
  } catch (e) {
    return fail(e)
  }
}

// ─── Memory Actions ───────────────────────────────────────────

export async function addMemoryAction(customerId: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createMemorySchema.parse(input)
    const memory = await customerService.addMemory(
      session.workspace.id,
      customerId,
      parsed,
      session.user.id
    )
    return ok(memory)
  } catch (e) {
    return fail(e)
  }
}

export async function getMemoriesAction(customerId: string) {
  try {
    const session = await loadSession()
    const memories = await customerService.getMemories(session.workspace.id, customerId)
    return ok(memories)
  } catch (e) {
    return fail(e)
  }
}

export async function getRebookingOpportunityAction(customerId: string) {
  try {
    const session = await loadSession()
    const opp = await rebookingService.getRebookingOpportunity(session.workspace.id, customerId)
    return ok(opp)
  } catch (e) {
    return fail(e)
  }
}

export async function deleteMemoryAction(memoryId: string) {
  try {
    const session = await loadSession()
    await customerService.deleteMemory(session.workspace.id, memoryId)
    return ok({ id: memoryId })
  } catch (e) {
    return fail(e)
  }
}

// ─── Interaction Actions ──────────────────────────────────────

export async function logInteractionAction(customerId: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createInteractionSchema.parse(input)
    const interaction = await customerService.logInteraction(
      session.workspace.id,
      customerId,
      parsed,
      session.user.id
    )
    return ok(interaction)
  } catch (e) {
    return fail(e)
  }
}

export async function getInteractionsAction(customerId: string) {
  try {
    const session = await loadSession()
    const interactions = await customerService.getInteractions(
      session.workspace.id,
      customerId
    )
    return ok(interactions)
  } catch (e) {
    return fail(e)
  }
}
