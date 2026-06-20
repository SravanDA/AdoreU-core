"use server"

import { loadSession } from "@/lib/session"
import { teamService } from "../services/team.service"
import { staffIntelligenceService } from "../services/staff-intelligence.service"
import { formatError } from "@/lib/errors"
import {
  createTeamMemberSchema,
  updateTeamMemberSchema,
  teamListFiltersSchema,
  createScheduleSchema,
  createCommissionRuleSchema,
} from "../validators/team.validators"
import type { TeamListFilters } from "../types/team.types"

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fields?: Record<string, string[]> }

function ok<T>(data: T): ActionResult<T> { return { success: true, data } }
function fail(error: unknown): ActionResult<never> {
  const f = formatError(error)
  return { success: false, error: f.message, fields: f.fields }
}

export async function listTeamMembersAction(filters: TeamListFilters = {}) {
  try {
    const session = await loadSession()
    const parsed = teamListFiltersSchema.parse(filters)
    return ok(await teamService.listMembers(session.workspace.id, parsed))
  } catch (e) { return fail(e) }
}

export async function getTeamMemberAction(id: string) {
  try {
    const session = await loadSession()
    return ok(await teamService.getMember(session.workspace.id, id))
  } catch (e) { return fail(e) }
}

export async function createTeamMemberAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createTeamMemberSchema.parse(input)
    return ok(await teamService.createMember(session.workspace.id, {
      ...parsed,
      email: parsed.email || undefined,
    }, session.user.id))
  } catch (e) { return fail(e) }
}

export async function updateTeamMemberAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = updateTeamMemberSchema.parse(input)
    return ok(await teamService.updateMember(session.workspace.id, id, parsed, session.user.id))
  } catch (e) { return fail(e) }
}

export async function removeTeamMemberAction(id: string) {
  try {
    const session = await loadSession()
    await teamService.removeMember(session.workspace.id, id)
    return ok({ id })
  } catch (e) { return fail(e) }
}

export async function getStaffIntelligenceAction(teamMemberId: string) {
  try {
    const session = await loadSession()
    const intel = await staffIntelligenceService.getStaffIntelligence(session.workspace.id, teamMemberId)
    return ok(intel)
  } catch (e) {
    return fail(e)
  }
}

export async function getStaffSchedulesAction(staffId: string, fromDate: Date, toDate: Date) {
  try {
    const session = await loadSession()
    return ok(await teamService.getSchedules(session.workspace.id, staffId, fromDate, toDate))
  } catch (e) { return fail(e) }
}

export async function setStaffScheduleAction(staffId: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createScheduleSchema.parse(input)
    return ok(await teamService.setSchedule(session.workspace.id, staffId, parsed))
  } catch (e) { return fail(e) }
}

export async function getCommissionRulesAction(staffId: string) {
  try {
    const session = await loadSession()
    return ok(await teamService.getCommissionRules(session.workspace.id, staffId))
  } catch (e) { return fail(e) }
}

export async function addCommissionRuleAction(staffId: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createCommissionRuleSchema.parse(input)
    return ok(await teamService.addCommissionRule(session.workspace.id, staffId, parsed))
  } catch (e) { return fail(e) }
}

export async function removeCommissionRuleAction(id: string) {
  try {
    const session = await loadSession()
    await teamService.removeCommissionRule(session.workspace.id, id)
    return ok({ id })
  } catch (e) { return fail(e) }
}

export async function getStaffCommissionLedgerAction(staffId: string) {
  try {
    const session = await loadSession()
    return ok(await teamService.getCommissionLedger(session.workspace.id, staffId))
  } catch (e) { return fail(e) }
}

export async function getStaffServicesAction(staffId: string) {
  try {
    const session = await loadSession()
    return ok(await teamService.getStaffServices(session.workspace.id, staffId))
  } catch (e) { return fail(e) }
}

export async function updateStaffServicesAction(staffId: string, services: { serviceId: string, durationOverride?: number | null, priceOverride?: number | null }[]) {
  try {
    const session = await loadSession()
    return ok(await teamService.updateStaffServices(session.workspace.id, staffId, services))
  } catch (e) { return fail(e) }
}
