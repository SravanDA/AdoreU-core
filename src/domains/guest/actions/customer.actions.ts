"use server"

import { logger } from "@/lib/logger"

import { serializeClient } from "@/lib/serialize"


import { ActionResult, ok, fail } from "@/lib/action-result"

// AdoreU — Customer Server Actions
// Source: Engineering Constitution — Service Constitution
// Rule: Server Actions orchestrate. Services decide. Actions never contain business logic.

import { loadSession } from "@/lib/session"
import { customerService } from "../services/customer.service"
import { requireCapability } from "@/lib/capability"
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



// ─── Actions ──────────────────────────────────────────────────

export async function listCustomersAction(filters: CustomerListFilters = {}) {
  try {
    const session = await loadSession()
    const parsed = customerListFiltersSchema.parse(filters)
    const result = await customerService.listCustomers(session.workspace.id, parsed)
    // Convert Decimal fields (lifetimeValue) to plain numbers for client serialization
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}

export async function getCustomerAction(id: string) {
  try {
    const session = await loadSession()
    const customer = await customerService.getCustomer(session.workspace.id, id)
    return ok(serializeClient(customer))
  } catch (e) {
    return fail(e)
  }
}

export async function getCustomerProfileAction(id: string) {
  try {
    const session = await loadSession()
    const profile = await customerService.getCustomerProfile(session.workspace.id, id)
    return ok(serializeClient(profile))
  } catch (e) {
    return fail(e)
  }
}

export async function getCustomerContextAction(id: string) {
  try {
    const session = await loadSession()
    const context = await customerService.getCustomerContext(session.workspace.id, id)
    return ok(serializeClient(context))
  } catch (e) {
    return fail(e)
  }
}

export async function getCustomerOperationalRollupAction(id: string) {
  try {
    const session = await loadSession()
    // Using getCustomerContext to get preferred staff & rhythm + getOperationalRollup
    const [context, rollup] = await Promise.all([
      customerService.getCustomerContext(session.workspace.id, id).catch(() => null),
      customerService.getOperationalRollup(session.workspace.id, id)
    ])
    
    // Calculate no shows
    const noShowCount = rollup.appointments.filter(a => ["no_show", "late_cancelled"].includes(a.status)).length
    const isNextVisitBooked = rollup.appointments.some(a => ["booked", "confirmed"].includes(a.status) && new Date(a.startsAt) > new Date())
    
    return ok(serializeClient({
      outstandingBalance: Number(rollup.customer.unpaidDebtBalance) || 0,
      noShowCount,
      isNextVisitBooked,
      theUsual: {
        preferredStaff: context?.preferredStaff || null,
        visitRhythmDays: context?.visitRhythmDays || null,
        lastService: context?.customer?.appointments?.[0]?.appointmentServices?.[0]?.service?.name || null
      }
    }))
  } catch (e) {
    return fail(e)
  }
}

export async function getCustomerTimelineAction(id: string) {
  try {
    const session = await loadSession()
    const timeline = await customerService.getTimeline(session.workspace.id, id)
    return ok(serializeClient(timeline))
  } catch (e) {
    return fail(e)
  }
}

export async function createCustomerAction(input: unknown) {
  try {
    logger.info("createCustomerAction STARTED", { input });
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
    logger.info("createCustomerAction SUCCESS");
    return ok(serializeClient(customer))
  } catch (e) {
    console.error("createCustomerAction ERROR:", e);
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
    return ok(serializeClient(customer))
  } catch (e) {
    return fail(e)
  }
}

export async function archiveCustomerAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "customer:delete" })
    await customerService.archiveCustomer(session.workspace.id, id, session.user.id)
    return ok({ id })
  } catch (e) {
    return fail(e)
  }
}

export async function mergeCustomerAction(sourceId: string, targetId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "customer:delete" })
    const merged = await customerService.mergeCustomer(session.workspace.id, sourceId, targetId, session.user.id)
    return ok(serializeClient(merged))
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
    return ok(serializeClient(memory))
  } catch (e) {
    return fail(e)
  }
}

export async function getMemoriesAction(customerId: string) {
  try {
    const session = await loadSession()
    const memories = await customerService.getMemories(session.workspace.id, customerId)
    return ok(serializeClient(memories))
  } catch (e) {
    return fail(e)
  }
}

export async function getRebookingOpportunityAction(customerId: string) {
  try {
    const session = await loadSession()
    const opp = await rebookingService.getRebookingOpportunity(session.workspace.id, customerId)
    return ok(serializeClient(opp))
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
    return ok(serializeClient(interaction))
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
    return ok(serializeClient(interactions))
  } catch (e) {
    return fail(e)
  }
}

