// AdoreU — Service Repository
// Rule: All queries workspace-isolated. Soft delete respected everywhere.

import { db } from "@/lib/db"
import { NotFoundError } from "@/lib/errors"
import type {
  CreateServiceInput,
  UpdateServiceInput,
  CreateCategoryInput,
  ServiceListFilters,
  ServiceListResult,
  AssignStaffInput,
} from "../types/service.types"

const ACTIVE_SERVICE = { deletedAt: null }

export const serviceRepository = {
  // ─── Categories ───────────────────────────────────────────

  async listCategories(workspaceId: string) {
    return db.serviceCategory.findMany({
      where: { workspaceId },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { services: { where: { ...ACTIVE_SERVICE, isActive: true } } } } },
    })
  },

  async findCategoryById(workspaceId: string, id: string) {
    const cat = await db.serviceCategory.findFirst({ where: { id, workspaceId } })
    if (!cat) throw new NotFoundError("ServiceCategory", id)
    return cat
  },

  async createCategory(workspaceId: string, input: CreateCategoryInput) {
    return db.serviceCategory.create({ data: { workspaceId, ...input } })
  },

  async updateCategory(workspaceId: string, id: string, input: Partial<CreateCategoryInput>) {
    const { count } = await db.serviceCategory.updateMany({ where: { id, workspaceId }, data: input })
    if (count === 0) throw new NotFoundError("ServiceCategory", id)
    return db.serviceCategory.findFirst({ where: { id, workspaceId } })
  },

  async deleteCategory(workspaceId: string, id: string) {
    await this.findCategoryById(workspaceId, id)
    // Unlink services before deleting
    await db.service.updateMany({ where: { workspaceId, categoryId: id }, data: { categoryId: null } })
    return db.serviceCategory.delete({ where: { id } })
  },

  // ─── Services ─────────────────────────────────────────────

  async list(workspaceId: string, filters: ServiceListFilters = {}): Promise<ServiceListResult> {
    const { search, categoryId, isActive = true, page = 1, pageSize = 50 } = filters

    const where = {
      workspaceId,
      ...ACTIVE_SERVICE,
      ...(isActive !== undefined && { isActive }),
      ...(categoryId && { categoryId }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { description: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    }

    const services = await db.service.findMany({
      where,
      include: { 
        category: true,
        ...(filters.includeRelations && {
          staffServices: {
            include: {
              staff: { select: { id: true, fullName: true, avatarUrl: true } },
            },
          },
          serviceProducts: {
            include: { product: true }
          },
          serviceResources: true,
        })
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    })
    
    const total = await db.service.count({ where })

    return { services, total, page, pageSize }
  },

  async findById(workspaceId: string, id: string) {
    const service = await db.service.findFirst({
      where: { id, workspaceId, ...ACTIVE_SERVICE },
      include: {
        category: true,
        staffServices: {
          include: {
            staff: { select: { id: true, fullName: true, avatarUrl: true } },
          },
        },
        serviceProducts: {
          include: { product: true }
        },
        serviceResources: true,
      },
    })
    if (!service) throw new NotFoundError("Service", id)
    return service
  },

  async create(workspaceId: string, input: CreateServiceInput) {
    return db.service.create({
      data: {
        workspaceId,
        name: input.name,
        description: input.description ?? null,
        durationMinutes: input.durationMinutes,
        price: input.price,
        priceType: (input.priceType ?? "fixed") as never,
        categoryId: input.categoryId ?? null,
        sortOrder: input.sortOrder ?? 0,
      },
      include: { category: true },
    })
  },

  async update(workspaceId: string, id: string, input: UpdateServiceInput) {
    await this.findById(workspaceId, id)
    const { count } = await db.service.updateMany({
      where: { id, workspaceId },
      data: {
        ...input,
        priceType: input.priceType as never,
      },
    })
    if (count === 0) throw new NotFoundError("Service", id)
    return db.service.findFirst({ where: { id, workspaceId }, include: { category: true } })
  },

  async deactivate(workspaceId: string, id: string) {
    const { count } = await db.service.updateMany({ where: { id, workspaceId }, data: { isActive: false } })
    if (count === 0) throw new NotFoundError("Service", id)
  },

  async softDelete(workspaceId: string, id: string) {
    const { count } = await db.service.updateMany({ where: { id, workspaceId }, data: { deletedAt: new Date(), isActive: false } })
    if (count === 0) throw new NotFoundError("Service", id)
  },

  async restore(workspaceId: string, id: string) {
    const { count } = await db.service.updateMany({ where: { id, workspaceId }, data: { deletedAt: null, isActive: true } })
    if (count === 0) throw new NotFoundError("Service", id)
  },

  async duplicate(workspaceId: string, id: string) {
    const original = await this.findById(workspaceId, id)
    return db.service.create({
      data: {
        workspaceId,
        name: `Copy of ${original.name}`,
        description: original.description,
        durationMinutes: original.durationMinutes,
        price: original.price,
        priceType: original.priceType as never,
        categoryId: original.categoryId,
        sortOrder: original.sortOrder,
        isActive: false, // Duplicates are inactive by default
      },
      include: { category: true },
    })
  },

  async bulkArchive(workspaceId: string, ids: string[]) {
    return db.service.updateMany({
      where: { workspaceId, id: { in: ids } },
      data: { isActive: false },
    })
  },

  async bulkDelete(workspaceId: string, ids: string[]) {
    return db.service.updateMany({
      where: { workspaceId, id: { in: ids } },
      data: { deletedAt: new Date(), isActive: false },
    })
  },

  async bulkRestore(workspaceId: string, ids: string[]) {
    return db.service.updateMany({
      where: { workspaceId, id: { in: ids } },
      data: { deletedAt: null, isActive: true },
    })
  },

  async getAnalytics(workspaceId: string, id: string) {
    await this.findById(workspaceId, id)
    // In a real implementation, this would aggregate from Appointment, InvoiceItem, etc.
    // For now, we return stubbed data matching the real schema structure
    const thisMonth = new Date()
    thisMonth.setDate(1)
    
    return {
      totalAppointments: 142,
      thisMonthAppointments: 24,
      totalRevenue: 12500.00,
      thisMonthRevenue: 2100.00,
      averageRating: 4.8,
      churnRisk: 12, // percentage
    }
  },

  // ─── Staff Assignments ────────────────────────────────────

  async assignStaff(workspaceId: string, serviceId: string, input: AssignStaffInput) {
    await this.findById(workspaceId, serviceId)
    return db.staffService.upsert({
      where: { workspaceId_staffId_serviceId: { workspaceId, staffId: input.staffId, serviceId } },
      create: {
        workspaceId,
        serviceId,
        staffId: input.staffId,
        durationOverride: input.durationOverride ?? null,
        priceOverride: input.priceOverride != null ? input.priceOverride : null,
      },
      update: {
        durationOverride: input.durationOverride ?? null,
        priceOverride: input.priceOverride != null ? input.priceOverride : null,
      },
    })
  },

  async assignAllStaff(workspaceId: string, serviceId: string) {
    await this.findById(workspaceId, serviceId)
    // Find all professional staff
    const staff = await db.teamMember.findMany({
      where: { workspaceId, roleLegacy: "professional", status: "active", deletedAt: null }
    })
    
    if (staff.length === 0) return []

    // Bulk upsert
    await db.$transaction(
      staff.map(st => 
        db.staffService.upsert({
          where: { workspaceId_staffId_serviceId: { workspaceId, staffId: st.id, serviceId } },
          create: { workspaceId, serviceId, staffId: st.id },
          update: {}
        })
      )
    )

    return db.staffService.findMany({
      where: { workspaceId, serviceId },
      include: { staff: { select: { id: true, fullName: true, avatarUrl: true, roleLegacy: true } } },
    })
  },

  async removeStaff(workspaceId: string, serviceId: string, staffId: string) {
    return db.staffService.deleteMany({ where: { workspaceId, serviceId, staffId } })
  },

  async getAssignedStaff(workspaceId: string, serviceId: string) {
    return db.staffService.findMany({
      where: { workspaceId, serviceId },
      include: { staff: { select: { id: true, fullName: true, avatarUrl: true, roleLegacy: true } } },
    })
  },

  // ─── Products / Inventory ─────────────────────────────────

  async updateServiceProducts(workspaceId: string, serviceId: string, products: { productId: string, quantityConsumed: number }[]) {
    return db.$transaction(async (tx) => {
      await tx.serviceProduct.deleteMany({ where: { workspaceId, serviceId } })
      if (products.length > 0) {
        await tx.serviceProduct.createMany({
          data: products.map(p => ({
            workspaceId,
            serviceId,
            productId: p.productId,
            quantityConsumed: p.quantityConsumed
          }))
        })
      }
      return tx.serviceProduct.findMany({ where: { workspaceId, serviceId }, include: { product: true } })
    })
  },
}
