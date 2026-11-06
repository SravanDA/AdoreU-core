// AdoreU — Customer Service
// Source: Engineering Constitution — Service Constitution
// Rule: Business logic lives here. Server Actions orchestrate. Services decide.

import { customerRepository } from "../repositories/customer.repository"
import { eventBus, EventTypes } from "@/lib/events"
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerListFilters,
  CreateMemoryInput,
  CreateInteractionInput,
} from "../types/customer.types"

export const customerService = {
  // ─── Queries ──────────────────────────────────────────────

  async listCustomers(workspaceId: string, filters: CustomerListFilters = {}) {
    return customerRepository.list(workspaceId, filters)
  },

  async getCustomer(workspaceId: string, id: string) {
    return customerRepository.findById(workspaceId, id)
  },

  async getCustomerProfile(workspaceId: string, id: string) {
    return customerRepository.findProfile(workspaceId, id)
  },

  async getCustomerContext(workspaceId: string, id: string) {
    return customerRepository.getCustomerContext(workspaceId, id)
  },

  async searchByPhone(workspaceId: string, phone: string) {
    return customerRepository.findByPhone(workspaceId, phone)
  },

  // ─── Commands ─────────────────────────────────────────────

  async createCustomer(
    workspaceId: string,
    input: CreateCustomerInput,
    performedBy?: string
  ) {
    const customer = await customerRepository.create(workspaceId, input, performedBy)

    await eventBus.emit(EventTypes.CUSTOMER_CREATED, {
      type: EventTypes.CUSTOMER_CREATED,
      workspaceId,
      entityType: "customer",
      entityId: customer.id,
      timestamp: new Date(),
      performedBy,
      payload: { phone: customer.phone, source: customer.source },
    })

    return customer
  },

  async updateCustomer(
    workspaceId: string,
    id: string,
    input: UpdateCustomerInput,
    performedBy?: string
  ) {
    const oldState = await customerRepository.findById(workspaceId, id)
    const customer = await customerRepository.update(workspaceId, id, input)

    const changes = Object.entries(input)
      .filter(([key, val]) => oldState && (oldState as any)[key] !== val)
      .map(([field, newValue]) => ({ field, oldValue: (oldState as any)[field], newValue }))

    await eventBus.emit(EventTypes.CUSTOMER_UPDATED, {
      type: EventTypes.CUSTOMER_UPDATED,
      workspaceId,
      entityType: "customer",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { fields: Object.keys(input), changes },
    })

    const profileFields = ["fullName", "email", "phone", "dateOfBirth", "gender"]
    const hasProfileChanges = changes.some(c => profileFields.includes(c.field))
    if (hasProfileChanges) {
      await eventBus.emit(EventTypes.CUSTOMER_PROFILE_UPDATED, {
        type: EventTypes.CUSTOMER_PROFILE_UPDATED,
        workspaceId,
        entityType: "customer",
        entityId: id,
        timestamp: new Date(),
        performedBy,
        payload: { changes: changes.filter(c => profileFields.includes(c.field)) },
      })
    }

    const preferenceFields = ["preferences", "notes", "optInMarketing"]
    const hasPreferenceChanges = changes.some(c => preferenceFields.includes(c.field))
    if (hasPreferenceChanges) {
      await eventBus.emit(EventTypes.CUSTOMER_PREFERENCES_CHANGED, {
        type: EventTypes.CUSTOMER_PREFERENCES_CHANGED,
        workspaceId,
        entityType: "customer",
        entityId: id,
        timestamp: new Date(),
        performedBy,
        payload: { changes: changes.filter(c => preferenceFields.includes(c.field)) },
      })
    }

    return customer
  },

  async archiveCustomer(workspaceId: string, id: string, performedBy?: string) {
    const customer = await customerRepository.archive(workspaceId, id)

    await eventBus.emit(EventTypes.CUSTOMER_ARCHIVED, {
      type: EventTypes.CUSTOMER_ARCHIVED,
      workspaceId,
      entityType: "customer",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: {},
    })

    return customer
  },

  async mergeCustomer(workspaceId: string, sourceId: string, targetId: string, performedBy?: string) {
    const mergedCustomer = await customerRepository.mergeCustomer(workspaceId, sourceId, targetId)

    await eventBus.emit("customer.merged", {
      type: "customer.merged",
      workspaceId,
      entityType: "customer",
      entityId: targetId,
      timestamp: new Date(),
      performedBy,
      payload: { sourceId },
    })

    // Also recalculate stats for the target via projection engine
    await eventBus.emit("customer.created", { // reusing listener to trigger recalculation
      type: "customer.created",
      workspaceId,
      entityType: "customer",
      entityId: targetId,
      timestamp: new Date(),
      performedBy,
      payload: {},
    })

    return mergedCustomer
  },

  // ─── Memory ───────────────────────────────────────────────

  async addMemory(
    workspaceId: string,
    customerId: string,
    input: CreateMemoryInput,
    performedBy?: string
  ) {
    const memory = await customerRepository.createMemory(
      workspaceId,
      customerId,
      { ...input, importance: input.importance || "contextual", title: input.title },
      performedBy
    )

    await eventBus.emit(EventTypes.MEMORY_CREATED, {
      type: EventTypes.MEMORY_CREATED,
      workspaceId,
      entityType: "customer",
      entityId: customerId,
      timestamp: new Date(),
      performedBy,
      payload: { category: input.category, importance: input.importance },
    })

    return memory
  },

  async getMemories(workspaceId: string, customerId: string) {
    return customerRepository.getMemories(workspaceId, customerId)
  },

  async deleteMemory(workspaceId: string, memoryId: string) {
    return customerRepository.deleteMemory(workspaceId, memoryId)
  },

  // ─── Interactions ─────────────────────────────────────────

  async logInteraction(
    workspaceId: string,
    customerId: string,
    input: CreateInteractionInput,
    performedBy?: string
  ) {
    return customerRepository.createInteraction(
      workspaceId,
      customerId,
      input,
      performedBy
    )
  },

  async getInteractions(workspaceId: string, customerId: string, limit?: number) {
    return customerRepository.getInteractions(workspaceId, customerId, limit)
  },

  // ─── Timeline ───────────────────────────────────────────────

  async getTimeline(workspaceId: string, customerId: string) {
    return customerRepository.getTimeline(workspaceId, customerId)
  },

  // ─── Operational Rollup ─────────────────────────────────────

  async getOperationalRollup(workspaceId: string, customerId: string) {
    return customerRepository.getOperationalRollup(workspaceId, customerId)
  }
}
