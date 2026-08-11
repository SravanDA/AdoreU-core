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
    const { search, health, isVip, status = "active", page = 1, pageSize = 25, source, ltvTier, visitCountTier, sortBy = "name", sortDir = "asc", segment } = filters

    // LTV range mapping
    const ltvRange: { gte?: number; lte?: number } = {}
    if (ltvTier === "zero")       { ltvRange.gte = 0; ltvRange.lte = 0 }
    else if (ltvTier === "under5k")  { ltvRange.gte = 1; ltvRange.lte = 4999 }
    else if (ltvTier === "5k_25k")   { ltvRange.gte = 5000; ltvRange.lte = 24999 }
    else if (ltvTier === "25k_1l")   { ltvRange.gte = 25000; ltvRange.lte = 99999 }
    else if (ltvTier === "above1l")  { ltvRange.gte = 100000 }

    // Visit count range mapping
    const visitRange: { gte?: number; lte?: number } = {}
    if (visitCountTier === "first")    { visitRange.gte = 0; visitRange.lte = 1 }
    else if (visitCountTier === "2_5") { visitRange.gte = 2; visitRange.lte = 5 }
    else if (visitCountTier === "6_20"){ visitRange.gte = 6; visitRange.lte = 20 }
    else if (visitCountTier === "above20") { visitRange.gte = 21 }

    // Sort mapping
    const orderByMap: Record<string, object> = {
      name:      { fullName: sortDir },
      ltv:       { lifetimeValue: sortDir },
      lastVisit: { lastVisitDate: sortDir },
      visits:    { totalVisits: sortDir },
    }
    const primarySort = orderByMap[sortBy] || { fullName: "asc" }
    // VIPs always float to the top unless sorting specifically by LTV/visits
    const orderBy = ["ltv", "visits"].includes(sortBy)
      ? [primarySort]
      : [{ isVip: "desc" as const }, primarySort]

    const where: any = {
      workspaceId,
      ...ACTIVE_CUSTOMER,
      ...(status && { status: status as never }),
      ...(health && { relationshipHealth: health as never }),
      ...(isVip !== undefined && { isVip }),
      ...(source && { source: source as never }),
      ...(ltvTier && { lifetimeValue: ltvRange as never }),
      ...(visitCountTier && { totalVisits: visitRange as never }),
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
          { email: { contains: search, mode: "insensitive" as const } },
          { displayName: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    }

    if (segment === "due") {
      where.relationshipHealth = "overdue"
    } else if (segment === "at_risk") {
      where.relationshipHealth = "at_risk"
    } else if (segment === "loyal") {
      where.totalVisits = { gte: 6 }
    } else if (segment === "new") {
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)
      where.createdAt = { gte: startOfMonth }
    } else if (segment === "memberships") {
      where.memberships = { some: { status: "active" } }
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
          avatarUrl: true,
        },
        orderBy,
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
    const customer = await db.$primary().customer.findFirst({
      where: { id, workspaceId, ...ACTIVE_CUSTOMER },
    })
    if (!customer) throw new NotFoundError("Customer", id)
    return customer
  },

  // Get full profile with related data
  async findProfile(workspaceId: string, id: string): Promise<CustomerProfile> {
    const customer = await db.$primary().customer.findFirst({
      where: { id, workspaceId, ...ACTIVE_CUSTOMER },
      include: {
        memories: { orderBy: [{ importance: "desc" }, { createdAt: "desc" }] },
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
            primaryStaff: { select: { id: true, fullName: true } },
            appointmentServices: {
              include: { service: { select: { id: true, name: true } } },
            },
          },
        },

        carePlans: {
          where: { status: "active" },
          orderBy: { createdAt: "desc" },
          take: 1,
          include: { items: { orderBy: { sequenceOrder: "asc" } } }
        },
        purchasedVouchers: {
          where: { status: { in: ["purchased", "partially_redeemed"] } },
          orderBy: { createdAt: "desc" }
        },
        loyaltyMember: {
          select: {
            currentPoints: true,
            currentTier: {
              select: { name: true }
            }
          }
        }
      },
    })
    if (!customer) throw new NotFoundError("Customer", id)
    return customer as CustomerProfile
  },

  // Find by phone (unique per workspace)
  async findByPhone(workspaceId: string, phone: string) {
    return db.$primary().customer.findFirst({
      where: { workspaceId, phone, ...ACTIVE_CUSTOMER },
    })
  },

  // ─── Context for Booking ──────────────────────────────────

  async getCustomerContext(workspaceId: string, id: string) {
    const customer = await db.customer.findFirst({
      where: { id, workspaceId, ...ACTIVE_CUSTOMER },
      include: {
        memories: { where: { importance: "critical" } },
        appointments: {
          where: { status: { in: ["completed"] } },
          orderBy: { startsAt: "desc" },
          take: 10,
          include: { 
            primaryStaff: { select: { id: true, fullName: true } },
            appointmentServices: { include: { service: true } }
          }
        }
      }
    })
    if (!customer) throw new NotFoundError("Customer", id)

    const staffCounts: Record<string, { id: string, name: string, count: number }> = {}
    customer.appointments.forEach((app: any) => {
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

    const entitlements = await db.customerEntitlement.findMany({
      where: {
        ownerId: id,
        workspaceId,
        status: { in: ["active"] },
      },
      include: { blueprint: { select: { name: true, type: true } } },
    })

    return {
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        lastVisitDate: customer.lastVisitDate,
        appointments: customer.appointments,
      },
      criticalMemories: customer.memories,
      activeEntitlements: entitlements.map(e => ({
        id: e.id,
        name: e.blueprint.name,
        type: e.blueprint.type,
        status: e.status,
        expiresAt: e.currentPeriodEnd,
      })),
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

    const { count } = await db.customer.updateMany({
      where: { id, workspaceId },
      data: { ...input, email: input.email ?? undefined },
    })
    if (count === 0) throw new NotFoundError("Customer", id)
    return this.findById(workspaceId, id)
  },

  // Soft delete (archive)
  async archive(workspaceId: string, id: string) {
    const { count } = await db.customer.updateMany({
      where: { id, workspaceId },
      data: { deletedAt: new Date(), status: "archived" },
    })
    if (count === 0) throw new NotFoundError("Customer", id)
  },

  // Merge (Deduplicate)
  async mergeCustomer(workspaceId: string, sourceId: string, targetId: string) {
    if (sourceId === targetId) throw new Error("Cannot merge customer into themselves");
    const source = await this.findById(workspaceId, sourceId);
    const target = await this.findById(workspaceId, targetId);

    return db.$transaction(async (tx) => {
      // 1. Re-parent all associated records
      await tx.appointment.updateMany({ where: { workspaceId, customerId: sourceId }, data: { customerId: targetId } });
      await tx.invoice.updateMany({ where: { workspaceId, customerId: sourceId }, data: { customerId: targetId } });
      await tx.relationshipMemory.updateMany({ where: { workspaceId, customerId: sourceId }, data: { customerId: targetId } });
      await tx.interactionLog.updateMany({ where: { workspaceId, customerId: sourceId }, data: { customerId: targetId } });
      await tx.feedback.updateMany({ where: { workspaceId, customerId: sourceId }, data: { customerId: targetId } });

      // 2. Sum LTV and Visit Count
      const newLtv = Number(target.lifetimeValue) + Number(source.lifetimeValue);
      const newTotalVisits = target.totalVisits + source.totalVisits;

      await tx.customer.updateMany({
        where: { id: targetId, workspaceId },
        data: {
          lifetimeValue: newLtv,
          totalVisits: newTotalVisits,
          // Preserve target's phone/email, merge source's if target lacks them
          phone: target.phone === "0000000000" && source.phone !== "0000000000" ? source.phone : undefined,
          email: !target.email && source.email ? source.email : undefined
        }
      });

      const updatedTarget = await tx.customer.findFirst({ where: { id: targetId, workspaceId } });

      // 3. Archive the source customer
      await tx.customer.updateMany({
        where: { id: sourceId, workspaceId },
        data: { deletedAt: new Date(), status: "archived", phone: `${source.phone}_merged_${Date.now()}` } // free up phone number
      });

      return updatedTarget;
    });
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
    return db.customer.updateMany({
      where: { id, workspaceId },
      data: stats as never,
    })
  },

  // ─── Memories ─────────────────────────────────────────────

  async createMemory(
    workspaceId: string,
    customerId: string,
    input: { category: string; content: string; importance: string; title?: string },
    createdBy?: string
  ) {
    return db.relationshipMemory.create({
      data: {
        workspaceId,
        customerId,
        title: input.title || input.content.slice(0, 50),
        category: input.category as never,
        content: input.content,
        importance: input.importance as never,
        source: "manual",
        createdBy: createdBy ?? null,
      },
    })
  },

  async getMemories(workspaceId: string, customerId: string) {
    return db.relationshipMemory.findMany({
      where: { workspaceId, customerId },
      orderBy: [{ importance: "desc" }, { createdAt: "desc" }],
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
    const [appointments, memories, interactions, invoices] = await Promise.all([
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
      db.invoice.findMany({
        where: { workspaceId, customerId },
        include: {
          items: true
        },
        orderBy: { createdAt: "desc" },
      }),
    ])

    return { appointments, memories, interactions, invoices }
  },

  async getOperationalRollup(workspaceId: string, customerId: string) {
    const customer = await this.findById(workspaceId, customerId)
    const [appointments, invoices] = await Promise.all([
      db.appointment.findMany({
        where: { workspaceId, customerId },
        select: { 
          id: true, 
          startsAt: true, 
          status: true,
          appointmentServices: { include: { service: true } }
        },
        orderBy: { startsAt: "desc" }
      }),
      db.invoice.findMany({
        where: { workspaceId, customerId },
        select: { id: true, totalAmount: true, status: true, createdAt: true },
        orderBy: { createdAt: "desc" }
      })
    ])
    
    return {
      customer,
      appointments,
      invoices,
      totalSpent: invoices.filter(i => i.status === "paid").reduce((acc, i) => acc + Number(i.totalAmount), 0),
      visitCount: appointments.filter(a => a.status === "completed").length
    }
  }
}
