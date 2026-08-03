"use server"

import { loadSession } from "@/lib/session"
import { RoleService, CreateRoleInput, UpdateRoleInput } from "../services/role.service"

export async function getRolesAction() {
  try {
    const session = await loadSession()
    if (!session?.workspace?.id) throw new Error("Unauthorized")
    const roles = await RoleService.getRoles(session.workspace.id)
    return { success: true, data: roles }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getCapabilitiesAction() {
  try {
    const capabilities = await RoleService.getCapabilities()
    return { success: true, data: capabilities }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function createRoleAction(input: CreateRoleInput) {
  try {
    const session = await loadSession()
    if (!session?.workspace?.id) throw new Error("Unauthorized")
    const role = await RoleService.createRole(session.workspace.id, input, session.user.id)
    return { success: true, data: role }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function updateRoleAction(roleId: string, input: UpdateRoleInput) {
  try {
    const session = await loadSession()
    if (!session?.workspace?.id) throw new Error("Unauthorized")
    const role = await RoleService.updateRole(session.workspace.id, roleId, input)
    return { success: true, data: role }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function deleteRoleAction(roleId: string) {
  try {
    const session = await loadSession()
    if (!session?.workspace?.id) throw new Error("Unauthorized")
    await RoleService.deleteRole(session.workspace.id, roleId)
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
