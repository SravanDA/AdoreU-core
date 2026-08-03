"use server"

import { logger } from "@/lib/logger"

import { ActionResult, ok, fail } from "@/lib/action-result"
import { revalidatePath } from "next/cache"

import { loadSession } from "@/lib/session"
import { serializeClient } from "@/lib/serialize"
import { teamService } from "../services/team.service"
import { staffIntelligenceService } from "../services/staff-intelligence.service"
import { requireCapability, resolveCapability, enforceScope } from "@/lib/capability"
import {
  createTeamMemberSchema,
  updateTeamMemberSchema,
  teamListFiltersSchema,
  createScheduleSchema,
  createCommissionRuleSchema,
  createStaffCertificationSchema,
  updateStaffServicesSchema
} from "../validators/team.validators"
import type { TeamListFilters } from "../types/team.types"



import { db } from "@/lib/db"

export async function listRolesAction() {
  try {
    const session = await loadSession()
    const roles = await db.role.findMany({
      where: { workspaceId: session.workspace.id },
      orderBy: { displayName: "asc" }
    })
    return ok(serializeClient(roles))
  } catch (e) {
    return fail(e)
  }
}

export async function listTeamMembersAction(filters: TeamListFilters = {}) {
  try {
    const session = await loadSession()
    const resolution = await resolveCapability({
      workspaceId: session.workspace.id,
      userId: session.user.id,
      capabilityCode: "team:members.read"
    })
    const scopeFilters = enforceScope(resolution, session.user.id, "id")
    const parsed = teamListFiltersSchema.parse(filters)
    const result = await teamService.listMembers(session.workspace.id, parsed, scopeFilters)
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getTeamMemberAction(id: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await teamService.getMember(session.workspace.id, id)))
  } catch (e) { return fail(e) }
}

export async function createTeamMemberAction(input: unknown) {
  try {
    logger.info("createTeamMemberAction STARTED", { input });
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:members.create" })
    const parsed = createTeamMemberSchema.parse(input)
    const result = await teamService.createMember(session.workspace.id, {
      ...parsed,
      email: parsed.email || undefined,
    }, session.user.id);
    logger.info("createTeamMemberAction SUCCESS");
    revalidatePath("/workspace", "layout");
    revalidatePath("/operations", "layout");
    return ok(serializeClient(result));
  } catch (e) {
    console.error("createTeamMemberAction ERROR:", e);
    return fail(e)
  }
}

export async function listStaffMemoriesAction(staffId: string) {
  try {
    const session = await loadSession()
    const memories = await db.staffMemory.findMany({
      where: { workspaceId: session.workspace.id, staffId },
      orderBy: { createdAt: "desc" }
    })
    return ok(serializeClient(memories))
  } catch (e) {
    return fail(e)
  }
}

export async function updateTeamMemberAction(id: string, input: unknown) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:members.edit" })
    const parsed = updateTeamMemberSchema.parse(input)
    const result = await teamService.updateMember(session.workspace.id, id, parsed, session.user.id);
    revalidatePath("/workspace", "layout");
    return ok(serializeClient(result));
  } catch (e) { return fail(e) }
}

export async function removeTeamMemberAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "staff:deactivate" })
    await teamService.removeMember(session.workspace.id, id);
    revalidatePath("/workspace", "layout");
    return ok({ id });
  } catch (e) { return fail(e) }
}

export async function getStaffIntelligenceAction(teamMemberId: string) {
  try {
    const session = await loadSession()
    const intel = await staffIntelligenceService.getStaffIntelligence(session.workspace.id, teamMemberId)
    return ok(serializeClient(intel))
  } catch (e) {
    return fail(e)
  }
}

export async function getWorkspaceStaffIntelligenceMapAction() {
  try {
    const session = await loadSession()
    const intelMap = await staffIntelligenceService.getWorkspaceStaffIntelligenceMap(session.workspace.id)
    return ok(serializeClient(intelMap))
  } catch (e) {
    return fail(e)
  }
}

export async function getStaffSchedulesAction(staffId: string, fromDate: Date, toDate: Date) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await teamService.getSchedules(session.workspace.id, staffId, fromDate, toDate)))
  } catch (e) { return fail(e) }
}

export async function setStaffScheduleAction(staffId: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createScheduleSchema.parse(input)
    const result = await teamService.setSchedule(session.workspace.id, staffId, parsed)
    revalidatePath("/calendar")
    revalidatePath("/team")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getCommissionRulesAction(staffId: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await teamService.getCommissionRules(session.workspace.id, staffId)))
  } catch (e) { return fail(e) }
}

export async function addCommissionRuleAction(staffId: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createCommissionRuleSchema.parse(input)
    return ok(serializeClient(await teamService.addCommissionRule(session.workspace.id, staffId, parsed)))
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
    return ok(serializeClient(await teamService.getCommissionLedger(session.workspace.id, staffId)))
  } catch (e) { return fail(e) }
}

export async function getStaffServicesAction(staffId: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await teamService.getStaffServices(session.workspace.id, staffId)))
  } catch (e) { return fail(e) }
}

export async function updateStaffServicesAction(staffId: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = updateStaffServicesSchema.parse(input)
    const result = await teamService.updateStaffServices(session.workspace.id, staffId, parsed)
    revalidatePath("/calendar")
    revalidatePath("/team")
    return ok(serializeClient(result))
  } catch (e) { return fail(e) }
}

export async function getStaffCertificationsAction(staffId: string) {
  try {
    const session = await loadSession()
    return ok(serializeClient(await teamService.getCertifications(session.workspace.id, staffId)))
  } catch (e) { return fail(e) }
}

export async function addStaffCertificationAction(staffId: string, input: unknown) {
  try {
    const session = await loadSession()
    const parsed = createStaffCertificationSchema.parse(input)
    return ok(serializeClient(await teamService.addCertification(session.workspace.id, staffId, parsed)))
  } catch (e) { return fail(e) }
}

export async function removeStaffCertificationAction(id: string) {
  try {
    const session = await loadSession()
    await teamService.removeCertification(session.workspace.id, id)
    return ok({ id })
  } catch (e) { return fail(e) }
}

// ─── Enterprise RBAC Actions ───────────────────────────────────────────────

export async function listSystemCapabilitiesAction() {
  try {
    const capabilities = await db.capability.findMany({
      orderBy: [
        { sortOrder: "asc" },
        { code: "asc" }
      ]
    })
    return ok(serializeClient(capabilities))
  } catch (e) { return fail(e) }
}

export async function getRoleWithCapabilitiesAction(roleId: string) {
  try {
    const session = await loadSession()
    const role = await db.role.findUnique({
      where: { id: roleId, workspaceId: session.workspace.id },
      include: {
        capabilities: true
      }
    })
    return ok(serializeClient(role))
  } catch (e) { return fail(e) }
}

export async function createCustomRoleAction(name: string, description?: string) {
  try {
    const session = await loadSession()
    const role = await db.role.create({
      data: {
        workspaceId: session.workspace.id,
        name: name.toLowerCase().replace(/\s+/g, "_"),
        displayName: name,
        isSystem: false
      }
    })
    revalidatePath("/workspace", "layout")
    return ok(serializeClient(role))
  } catch (e) { return fail(e) }
}

export async function updateRoleCapabilitiesAction(roleId: string, capabilityCodes: string[]) {
  try {
    const session = await loadSession()
    
    // Security check: Verify the role belongs to the workspace
    const role = await db.role.findUnique({
      where: { id: roleId, workspaceId: session.workspace.id }
    })
    if (!role) throw new Error("Role not found")
    if (role.name === "owner") throw new Error("Cannot modify system owner role")

    // Transaction to replace all capabilities for the role
    await db.$transaction([
      db.roleCapability.deleteMany({
        where: { roleId }
      }),
      db.roleCapability.createMany({
        data: capabilityCodes.map(code => ({
          roleId,
          capabilityCode: code,
          scope: "workspace"
        }))
      })
    ])

    revalidatePath("/workspace", "layout")
    return ok({ success: true })
  } catch (e) { return fail(e) }
}
