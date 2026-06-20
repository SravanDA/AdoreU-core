// AdoreU — Customer Repository
// Source: Engineering Constitution — Database Constitution
// Rule: All queries go through workspace isolation. Soft delete respected everywhere.

import { db } from "@/lib/db"
import { NotFoundError, ConflictError } from "@/lib/errors"
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerListFilters,
  CustomerListResult,
  CustomerProfile,
  CustomerSummary,
} from "../types/customer.types"

// ─── Helpers ─────────────────────────────────────────────────

const ACTIVE_CUSTOMER = { deletedAt: null }

function toCustomerSummary(c: {
  id: string
  fullName: string
  displayName: string | null
  phone: string
  email: string | null
  gender: string | null
  relationshipHealth: string
  isVip: boolean
  lastVisitDate: Date | null
  totalVisits: number
  lifetimeValue: unknown
  status: string
  createdAt: Date
}): CustomerSummary {
  return {
    ...c,
    lifetimeValue: Number(c.lifetimeValue),
    gender: c.gender as CustomerSummary["gender"],
    relationshipHealth: c.relationshipHealth as CustomerSummary["relationshipHealth"],
    status: c.status as CustomerSummary["status"],
  }
}

// ─── Repository ──────────────────────────────────────────────

export const customerRepository = {
  // List customers with filtering + pagination
  async list(
    workspaceId: string,
    filters: CustomerListFilters = {}
  ): Promise<CustomerListResult> {
    const { search, health, isVip, status = "active", page = 1, pageSize = 25 } = filters

    const where = {
      workspaceId,
      ...ACTIVE_CUSTOMER,
      ...(status && { status: status as never }),
      ...(health && { relationshipHealth: health as never }),
      ...(isVip !== undefined && { isVip }),
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
          { email: { contains: search, mode: "insensitive" as const } },
          { displayName: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    }

    const [customers, total] = await Promise.all([
      db.customer.findMany({
        where,
        select: {
          id: true,
          fullName: true,
          displayName: true,
          phone: true,
          email: true,
          gender: true,
          relationshipHealth: true,
          isVip: true,
          lastVisitDate: true,
          totalVisits: true,
          lifetimeValue: true,
          status: true,
          createdAt: true,
        },
        orderBy: [{ isVip: "desc" }, { fullName: "asc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.customer.count({ where }),
    ])

    return {
      customers: customers.map(toCustomerSummary),
      total,
      page,
      pageSize,
    }
  },

  // Get single customer
  async findById(workspaceId: string, id: string) {
    const customer = await db.customer.findFirst({
      where: { id, workspaceId, ...ACTIVE_CUSTOMER },
    })
    if (!customer) throw new NotFoundError("Customer", id)
    return customer
  },

  // Get full profile with related data
  async findProfile(workspaceId: string, id: string): Promise<CustomerProfile> {
    const customer = await db.customer.findFirst({
      where: { id, workspaceId, ...ACTIVE_CUSTOMER },
      include: {
        memories: { orderBy: [{ isCritical: "desc" }, { createdAt: "desc" }] },
        feedbacks: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
        interactions: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        appointments: {
          where: { status: { in: ["completed", "in_service", "checked_in", "booked", "confirmed"] } },
          orderBy: { startsAt: "desc" },
          take: 10,
          include: {
            appointmentServices: {
              include: { service: { select: { id: true, name: true } } },
            },
          },
        },
      },
    })
    if (!customer) throw new NotFoundError("Customer", id)
    return customer as CustomerProfile
  },

  // Find by phone (unique per workspace)
  async findByPhone(workspaceId: string, phone: string) {
    return db.customer.findFirst({
      where: { workspaceId, phone, ...ACTIVE_CUSTOMER },
    })
  },

  // ─── Context for Booking ──────────────────────────────────

  async getCustomerContext(workspaceId: string, id: string) {
    const customer = await db.customer.findFirst({
      where: { id, workspaceId, ...ACTIVE_CUSTOMER },
      include: {
        memories: { where: { isCritical: true } },
        memberships: {
          where: { status: "active" },
          include: { plan: { select: { name: true } } }
        },
        packages: {
          where: { status: "active" },
          include: { package: { select: { name: true } } }
        },
        appointments: {
          where: { status: { in: ["completed"] } },
          orderBy: { startsAt: "desc" },
          take: 10,
          include: { primaryStaff: { select: { id: true, fullName: true } } }
        }
      }
    })
    if (!customer) throw new NotFoundError("Customer", id)

    const staffCounts: Record<string, { id: string, name: string, count: number }> = {}
    customer.appointments.forEach(app => {
      if (app.primaryStaff) {
        if (!staffCounts[app.primaryStaff.id]) {
          staffCounts[app.primaryStaff.id] = { id: app.primaryStaff.id, name: app.primaryStaff.fullName, count: 0 }
        }
        staffCounts[app.primaryStaff.id].count++
      }
    })
    
    let preferredStaff = null
    let maxCount = 0
    for (const s of Object.values(staffCounts)) {
      if (s.count > maxCount) {
        maxCount = s.count
        preferredStaff = { id: s.id, name: s.name }
      }
    }

    let visitRhythmDays = null
    if (customer.appointments.length >= 2) {
      const recent = customer.appointments.slice(0, 5)
      let totalDays = 0
      for (let i = 0; i < recent.length - 1; i++) {
        const diffTime = Math.abs(recent[i].startsAt.getTime() - recent[i+1].startsAt.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        totalDays += diffDays
      }
      visitRhythmDays = Math.round(totalDays / (recent.length - 1))
    }

    return {
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        lastVisitDate: customer.lastVisitDate,
      },
      criticalMemories: customer.memories,
      activeMemberships: customer.memberships,
      activePackages: customer.packages,
      preferredStaff,
      visitRhythmDays
    }
  },

  // Create
  async create(workspaceId: string, input: CreateCustomerInput, createdBy?: string) {
    // Check phone uniqueness
    const existing = await this.findByPhone(workspaceId, input.phone)
    if (existing) {
      throw new ConflictError(
        `A customer with phone ${input.phone} already exists in this workspace`
      )
    }

    return db.customer.create({
      data: {
        workspaceId,
        ...input,
        email: input.email || null,
        createdBy: createdBy ?? null,
      },
    })
  },

  // Update
  async update(workspaceId: string, id: string, input: UpdateCustomerInput) {
    await this.findById(workspaceId, id) // Ensures exists + belongs to workspace

    // If updating phone, check uniqueness
    if (input.phone) {
      const existing = await db.customer.findFirst({
        where: { workspaceId, phone: input.phone, ...ACTIVE_CUSTOMER, NOT: { id } },
      })
      if (existing) {
        throw new ConflictError(`Phone ${input.phone} is already used by another customer`)
      }
    }

    return db.customer.update({
      where: { id },
      data: { ...input, email: input.email ?? undefined },
    })
  },

  // Soft delete (archive)
  async archive(workspaceId: string, id: string) {
    await this.findById(workspaceId, id)
    return db.customer.update({
      where: { id },
      data: { deletedAt: new Date(), status: "archived" },
    })
  },

  // Update computed stats (called by event handlers)
  async updateStats(
    workspaceId: string,
    id: string,
    stats: Partial<{
      lastVisitDate: Date
      totalVisits: number
      lifetimeValue: number
      relationshipHealth: string
      isVip: boolean
    }>
  ) {
    return db.customer.update({
      where: { id },
      data: stats as never,
    })
  },

  // ─── Memories ─────────────────────────────────────────────

  async createMemory(
    workspaceId: string,
    customerId: string,
    input: { category: string; content: string; isCritical: boolean },
    createdBy?: string
  ) {
    return db.relationshipMemory.create({
      data: {
        workspaceId,
        customerId,
        category: input.category as never,
        content: input.content,
        isCritical: input.isCritical,
        source: "manual",
        createdBy: createdBy ?? null,
      },
    })
  },

  async getMemories(workspaceId: string, customerId: string) {
    return db.relationshipMemory.findMany({
      where: { workspaceId, customerId },
      orderBy: [{ isCritical: "desc" }, { createdAt: "desc" }],
    })
  },

  async deleteMemory(workspaceId: string, id: string) {
    return db.relationshipMemory.delete({
      where: { id, workspaceId },
    })
  },

  // ─── Interactions ─────────────────────────────────────────

  async createInteraction(
    workspaceId: string,
    customerId: string,
    input: { type: string; direction: string; content?: string },
    loggedBy?: string
  ) {
    return db.interactionLog.create({
      data: {
        workspaceId,
        customerId,
        type: input.type as never,
        direction: input.direction as never,
        content: input.content ?? null,
        loggedBy: loggedBy ?? null,
      },
    })
  },

  async getInteractions(workspaceId: string, customerId: string, limit = 50) {
    return db.interactionLog.findMany({
      where: { workspaceId, customerId },
      orderBy: { createdAt: "desc" },
      take: limit,
    })
  },

  // ─── Timeline ───────────────────────────────────────────────

  async getTimeline(workspaceId: string, customerId: string) {
    const [appointments, memories, interactions] = await Promise.all([
      db.appointment.findMany({
        where: { workspaceId, customerId },
        include: {
          appointmentServices: { include: { service: true } },
          serviceNotes: true,
          feedbacks: true,
        },
        orderBy: { startsAt: "desc" },
      }),
      db.relationshipMemory.findMany({
        where: { workspaceId, customerId },
        orderBy: { createdAt: "desc" },
      }),
      db.interactionLog.findMany({
        where: { workspaceId, customerId },
        orderBy: { createdAt: "desc" },
      }),
    ])

    return { appointments, memories, interactions }
  }
}
