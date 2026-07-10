// AdoreU — Service Domain Service
// Rule: Business logic lives here. Never in pages, components, or actions.

import { serviceRepository } from "../repositories/service.repository"
import { eventBus, EventTypes } from "@/lib/events"
import type {
  CreateServiceInput,
  UpdateServiceInput,
  CreateCategoryInput,
  ServiceListFilters,
  AssignStaffInput,
} from "../types/service.types"

export const serviceService = {
  // ─── Categories ───────────────────────────────────────────

  async listCategories(workspaceId: string) {
    return serviceRepository.listCategories(workspaceId)
  },

  async createCategory(workspaceId: string, input: CreateCategoryInput) {
    return serviceRepository.createCategory(workspaceId, input)
  },

  async updateCategory(workspaceId: string, id: string, input: Partial<CreateCategoryInput>) {
    return serviceRepository.updateCategory(workspaceId, id, input)
  },

  async deleteCategory(workspaceId: string, id: string) {
    return serviceRepository.deleteCategory(workspaceId, id)
  },

  // ─── Services ─────────────────────────────────────────────

  async listServices(workspaceId: string, filters: ServiceListFilters = {}) {
    return serviceRepository.list(workspaceId, filters)
  },

  async getService(workspaceId: string, id: string) {
    return serviceRepository.findById(workspaceId, id)
  },

  async createService(workspaceId: string, input: CreateServiceInput, performedBy?: string) {
    const service = await serviceRepository.create(workspaceId, input)

    await eventBus.emit(EventTypes.SERVICE_CREATED, {
      type: EventTypes.SERVICE_CREATED,
      workspaceId,
      entityType: "service",
      entityId: service.id,
      timestamp: new Date(),
      performedBy,
      payload: { name: service.name, price: Number(service.price) },
    })

    return service
  },

  async updateService(workspaceId: string, id: string, input: UpdateServiceInput, performedBy?: string) {
    const service = await serviceRepository.update(workspaceId, id, input)

    await eventBus.emit(EventTypes.SERVICE_UPDATED, {
      type: EventTypes.SERVICE_UPDATED,
      workspaceId,
      entityType: "service",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { fields: Object.keys(input) },
    })

    return service
  },

  async deactivateService(workspaceId: string, id: string, performedBy?: string) {
    const service = await serviceRepository.deactivate(workspaceId, id)

    await eventBus.emit(EventTypes.SERVICE_DEACTIVATED, {
      type: EventTypes.SERVICE_DEACTIVATED,
      workspaceId,
      entityType: "service",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: {},
    })

    return service
  },

  async deleteService(workspaceId: string, id: string, performedBy?: string) {
    const service = await serviceRepository.softDelete(workspaceId, id)
    
    // We reuse deactivated event for soft delete in our event system for now,
    // or we can use a new one. Let's use deactivated.
    await eventBus.emit(EventTypes.SERVICE_DEACTIVATED, {
      type: EventTypes.SERVICE_DEACTIVATED,
      workspaceId,
      entityType: "service",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { deleted: true },
    })
    
    return service
  },

  async restoreService(workspaceId: string, id: string, performedBy?: string) {
    const service = await serviceRepository.restore(workspaceId, id)
    
    await eventBus.emit(EventTypes.SERVICE_UPDATED, {
      type: EventTypes.SERVICE_UPDATED,
      workspaceId,
      entityType: "service",
      entityId: id,
      timestamp: new Date(),
      performedBy,
      payload: { restored: true },
    })
    
    return service
  },

  async duplicateService(workspaceId: string, id: string, performedBy?: string) {
    const service = await serviceRepository.duplicate(workspaceId, id)
    
    await eventBus.emit(EventTypes.SERVICE_CREATED, {
      type: EventTypes.SERVICE_CREATED,
      workspaceId,
      entityType: "service",
      entityId: service.id,
      timestamp: new Date(),
      performedBy,
      payload: { duplicatedFrom: id },
    })
    
    return service
  },

  async bulkArchiveServices(workspaceId: string, ids: string[], performedBy?: string) {
    const result = await serviceRepository.bulkArchive(workspaceId, ids)
    return result
  },

  async bulkDeleteServices(workspaceId: string, ids: string[], performedBy?: string) {
    const result = await serviceRepository.bulkDelete(workspaceId, ids)
    return result
  },

  async bulkRestoreServices(workspaceId: string, ids: string[], performedBy?: string) {
    const result = await serviceRepository.bulkRestore(workspaceId, ids)
    return result
  },

  async getServiceAnalytics(workspaceId: string, id: string) {
    return serviceRepository.getAnalytics(workspaceId, id)
  },

  // ─── Staff Assignments ────────────────────────────────────

  async assignStaff(workspaceId: string, serviceId: string, input: AssignStaffInput) {
    return serviceRepository.assignStaff(workspaceId, serviceId, input)
  },

  async assignAllStaff(workspaceId: string, serviceId: string) {
    return serviceRepository.assignAllStaff(workspaceId, serviceId)
  },

  async removeStaff(workspaceId: string, serviceId: string, staffId: string) {
    return serviceRepository.removeStaff(workspaceId, serviceId, staffId)
  },

  async getAssignedStaff(workspaceId: string, serviceId: string) {
    return serviceRepository.getAssignedStaff(workspaceId, serviceId)
  },

  async updateServiceProducts(workspaceId: string, serviceId: string, products: { productId: string, quantityConsumed: number }[]) {
    return serviceRepository.updateServiceProducts(workspaceId, serviceId, products)
  },
}
