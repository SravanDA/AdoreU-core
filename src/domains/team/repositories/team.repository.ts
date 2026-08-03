// AdoreU — Team Repository

import { db } from "@/lib/db"
import { NotFoundError } from "@/lib/errors"
import type {
  CreateTeamMemberInput,
  UpdateTeamMemberInput,
  TeamListFilters,
  CreateScheduleInput,
  CreateCommissionRuleInput,
  CreateStaffCertificationInput,
  UpdateStaffServiceInput
} from "../types/team.types"

const ACTIVE_MEMBER = { deletedAt: null }

export const teamRepository = {
  // ─── Team Members ─────────────────────────────────────────

  async list(workspaceId: string, filters: TeamListFilters = {}, scopeFilters: Record<string, any> = {}) {
    const { search, roleId, status } = filters
    return db.teamMember.findMany({
      where: {
        workspaceId,
        ...ACTIVE_MEMBER,
        ...scopeFilters,
        ...(roleId && { roleId }),
        ...(status && { status: status as never }),
        ...(search && {
          OR: [
            { fullName: { contains: search, mode: "insensitive" as const } },
            { displayName: { contains: search, mode: "insensitive" as const } },
            { specialization: { contains: search, mode: "insensitive" as const } },
          ],
        }),
      },
      include: {
        staffServices: { select: { serviceId: true, durationOverride: true } }
      },
      orderBy: [{ sortOrder: "asc" }, { fullName: "asc" }],
    })
  },

  async findById(workspaceId: string, id: string) {
    const member = await db.teamMember.findFirst({
      where: { id, workspaceId, ...ACTIVE_MEMBER },
      include: {
        staffServices: { include: { service: { include: { category: true } } } },
        commissionRules: { orderBy: { effectiveFrom: "desc" } },
      },
    })
    if (!member) throw new NotFoundError("TeamMember", id)
    return member
  },

  async create(workspaceId: string, input: CreateTeamMemberInput) {
    return db.teamMember.create({
      data: {
        workspaceId,
        fullName: input.fullName,
        displayName: input.displayName ?? null,
        phone: input.phone ?? null,
        email: input.email || null,
        avatarUrl: input.avatarUrl || null,
        roleId: input.roleId,
        roleLegacy: input.roleLegacy as never,
        specialization: input.specialization ?? null,
        sortOrder: input.sortOrder ?? 0,
      },
    })
  },

  async update(workspaceId: string, id: string, input: UpdateTeamMemberInput) {
    await this.findById(workspaceId, id)
    const { count } = await db.teamMember.updateMany({
      where: { id, workspaceId },
      data: {
        ...input,
        roleId: input.roleId,
        roleLegacy: input.roleLegacy as never,
        status: input.status as never,
        email: input.email || undefined,
        avatarUrl: input.avatarUrl !== undefined ? input.avatarUrl : undefined,
      },
    })
    if (count === 0) throw new NotFoundError("TeamMember", id)
    return this.findById(workspaceId, id)
  },

  async softDelete(workspaceId: string, id: string) {
    const { count } = await db.teamMember.updateMany({
      where: { id, workspaceId },
      data: { deletedAt: new Date(), status: "inactive" as never },
    })
    if (count === 0) throw new NotFoundError("TeamMember", id)
  },

  // ─── Schedules ────────────────────────────────────────────

  async getSchedules(workspaceId: string, staffId: string, fromDate: Date, toDate: Date) {
    return db.staffSchedule.findMany({
      where: {
        workspaceId,
        staffId,
        date: { gte: fromDate, lte: toDate },
      },
      orderBy: { date: "asc" },
    })
  },

  async upsertSchedule(workspaceId: string, staffId: string, input: CreateScheduleInput) {
    return db.staffSchedule.upsert({
      where: { workspaceId_staffId_date: { workspaceId, staffId, date: input.date } },
      create: {
        workspaceId,
        staffId,
        date: input.date,
        startsAt: input.startsAt ?? null,
        endsAt: input.endsAt ?? null,
        isOff: input.isOff ?? false,
        note: input.note ?? null,
      },
      update: {
        startsAt: input.startsAt ?? null,
        endsAt: input.endsAt ?? null,
        isOff: input.isOff ?? false,
        note: input.note ?? null,
      },
    })
  },

  // ─── Commission Rules ─────────────────────────────────────

  async getCommissionRules(workspaceId: string, staffId: string) {
    return db.staffCommissionRule.findMany({
      where: { workspaceId, staffId },
      orderBy: { effectiveFrom: "desc" },
    })
  },

  async createCommissionRule(workspaceId: string, staffId: string, input: CreateCommissionRuleInput) {
    return db.staffCommissionRule.create({
      data: {
        workspaceId,
        staffId,
        commissionType: input.commissionType as never,
        rate: input.rate,
        categoryId: input.categoryId ?? null,
        effectiveFrom: input.effectiveFrom,
        effectiveTo: input.effectiveTo ?? null,
      },
    })
  },

  async deleteCommissionRule(workspaceId: string, id: string) {
    return db.staffCommissionRule.delete({ where: { id, workspaceId } })
  },

  // ─── Commission Ledger ────────────────────────────────────

  async getCommissionLedger(workspaceId: string, staffId: string) {
    return db.commissionLedger.findMany({
      where: { workspaceId, staffId },
      include: { invoice: { select: { invoiceNumber: true, finalizedAt: true } } },
      orderBy: { createdAt: "desc" },
    })
  },

  // ─── Staff Services ───────────────────────────────────────

  async getStaffServices(workspaceId: string, staffId: string) {
    return db.staffService.findMany({
      where: { workspaceId, staffId },
      include: { service: { select: { name: true, durationMinutes: true, price: true } } },
    })
  },

  async updateStaffServices(workspaceId: string, staffId: string, services: UpdateStaffServiceInput[]) {
    return db.$transaction(async (tx) => {
      await tx.staffService.deleteMany({ where: { workspaceId, staffId } })
      
      if (services.length > 0) {
        await tx.staffService.createMany({
          data: services.map(s => ({
            workspaceId,
            staffId,
            serviceId: s.serviceId,
            durationOverride: s.durationOverride ?? null,
            priceOverride: s.priceOverride ?? null,
            skillLevel: s.skillLevel,
            priority: s.priority,
            confidenceScore: s.confidenceScore,
            isSpecialty: s.isSpecialty
          }))
        })
      }
      
      return tx.staffService.findMany({ where: { workspaceId, staffId }, include: { service: true } })
    })
  },

  // ─── Certifications ───────────────────────────────────────

  async getCertifications(workspaceId: string, staffId: string) {
    return db.staffCertification.findMany({
      where: { workspaceId, staffId },
      orderBy: { issuedAt: "desc" },
    })
  },

  async addCertification(workspaceId: string, staffId: string, input: CreateStaffCertificationInput) {
    return db.staffCertification.create({
      data: {
        workspaceId,
        staffId,
        ...input,
      },
    })
  },

  async deleteCertification(workspaceId: string, id: string) {
    return db.staffCertification.delete({ where: { id, workspaceId } })
  },

  // ─── Availability Check ───────────────────────────────────

  async isAvailableOn(workspaceId: string, staffId: string, date: Date): Promise<boolean> {
    const schedule = await db.staffSchedule.findUnique({
      where: { workspaceId_staffId_date: { workspaceId, staffId, date } },
    })
    // If no schedule entry, staff follows default working hours → available
    if (!schedule) return true
    return !schedule.isOff
  },
}
