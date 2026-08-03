// AdoreU — Team Service

import { teamRepository } from "../repositories/team.repository"
import { eventBus, EventTypes } from "@/lib/events"
import { db } from "@/lib/db"
import type {
  CreateTeamMemberInput,
  UpdateTeamMemberInput,
  TeamListFilters,
  CreateScheduleInput,
  CreateCommissionRuleInput,
  CreateStaffCertificationInput,
  UpdateStaffServiceInput
} from "../types/team.types"

export const teamService = {
  async listMembers(workspaceId: string, filters: TeamListFilters = {}, scopeFilters: Record<string, any> = {}) {
    return teamRepository.list(workspaceId, filters, scopeFilters)
  },

  async getMember(workspaceId: string, id: string) {
    return teamRepository.findById(workspaceId, id)
  },

  async createMember(workspaceId: string, input: CreateTeamMemberInput, performedBy?: string) {
    if (!input.roleId) {
      const defaultRole = await db.role.findFirst({
        where: { workspaceId, isDefault: true }
      })
      if (defaultRole) {
        input.roleId = defaultRole.id
      }
    }

    const member = await teamRepository.create(workspaceId, input)

    await eventBus.emit(EventTypes.TEAM_MEMBER_CREATED, {
      type: EventTypes.TEAM_MEMBER_CREATED,
      workspaceId,
      entityType: "team_member",
      entityId: member.id,
      timestamp: new Date(),
      performedBy,
      payload: { roleId: member.roleId, roleLegacy: member.roleLegacy },
    })

    return member
  },

  async updateMember(workspaceId: string, id: string, input: UpdateTeamMemberInput, performedBy?: string) {
    const member = await teamRepository.update(workspaceId, id, input)

    if (input.status) {
      await eventBus.emit(EventTypes.TEAM_MEMBER_STATUS_CHANGED, {
        type: EventTypes.TEAM_MEMBER_STATUS_CHANGED,
        workspaceId,
        entityType: "team_member",
        entityId: id,
        timestamp: new Date(),
        performedBy,
        payload: { status: input.status },
      })
    } else {
      await eventBus.emit(EventTypes.TEAM_MEMBER_UPDATED, {
        type: EventTypes.TEAM_MEMBER_UPDATED,
        workspaceId,
        entityType: "team_member",
        entityId: id,
        timestamp: new Date(),
        performedBy,
        payload: { fields: Object.keys(input) },
      })
    }

    return member
  },

  async removeMember(workspaceId: string, id: string) {
    return teamRepository.softDelete(workspaceId, id)
  },

  // ─── Schedules ────────────────────────────────────────────

  async getSchedules(workspaceId: string, staffId: string, fromDate: Date, toDate: Date) {
    return teamRepository.getSchedules(workspaceId, staffId, fromDate, toDate)
  },

  async setSchedule(workspaceId: string, staffId: string, input: CreateScheduleInput) {
    return teamRepository.upsertSchedule(workspaceId, staffId, input)
  },

  async isAvailableOn(workspaceId: string, staffId: string, date: Date) {
    return teamRepository.isAvailableOn(workspaceId, staffId, date)
  },

  // ─── Commission Rules ─────────────────────────────────────

  async getCommissionRules(workspaceId: string, staffId: string) {
    return teamRepository.getCommissionRules(workspaceId, staffId)
  },

  async addCommissionRule(workspaceId: string, staffId: string, input: CreateCommissionRuleInput) {
    return teamRepository.createCommissionRule(workspaceId, staffId, input)
  },

  async removeCommissionRule(workspaceId: string, id: string) {
    return teamRepository.deleteCommissionRule(workspaceId, id)
  },

  async getCommissionLedger(workspaceId: string, staffId: string) {
    return teamRepository.getCommissionLedger(workspaceId, staffId)
  },

  // ─── Staff Services ───────────────────────────────────────

  async getStaffServices(workspaceId: string, staffId: string) {
    return teamRepository.getStaffServices(workspaceId, staffId)
  },

  async updateStaffServices(workspaceId: string, staffId: string, services: UpdateStaffServiceInput[]) {
    return teamRepository.updateStaffServices(workspaceId, staffId, services)
  },

  // ─── Certifications ───────────────────────────────────────

  async getCertifications(workspaceId: string, staffId: string) {
    return teamRepository.getCertifications(workspaceId, staffId)
  },

  async addCertification(workspaceId: string, staffId: string, input: CreateStaffCertificationInput) {
    return teamRepository.addCertification(workspaceId, staffId, input)
  },

  async removeCertification(workspaceId: string, id: string) {
    return teamRepository.deleteCertification(workspaceId, id)
  },
}
