"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"

import { loadSession } from "@/lib/session"
import { workspaceService } from "../services/workspace.service"
import { 
  businessProfileSchema, 
  guestExperienceSettingsSchema, 
  toggleExtensionSchema,
  workspacePreferencesSchema
} from "../validators/workspace.validators"
import { serializeClient } from "@/lib/serialize"


export async function updateWorkspacePreferencesAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = workspacePreferencesSchema.parse(input)
    const result = await workspaceService.setWorkspacePreferences(session.workspace.id, parsed)
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}

export async function getWorkspaceSettingsAction() {
  try {
    const session = await loadSession()
    return ok({
      businessProfile: await workspaceService.getBusinessProfile(session.workspace.id),
      guestExperience: await workspaceService.getGuestExperienceSettings(session.workspace.id),
      extensions: await workspaceService.getExtensions(session.workspace.id),
    })
  } catch (e) {
    return fail(e)
  }
}

export async function updateBusinessProfileAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = businessProfileSchema.parse(input)
    
    // Save to database via service
    const result = await workspaceService.setBusinessProfile(session.workspace.id, parsed)
    
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}

export async function updateGuestExperienceAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = guestExperienceSettingsSchema.parse(input)
    const result = await workspaceService.setGuestExperienceSettings(session.workspace.id, parsed)
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}

export async function toggleExtensionAction(input: unknown) {
  try {
    const session = await loadSession()
    const parsed = toggleExtensionSchema.parse(input)
    const result = await workspaceService.toggleExtension(session.workspace.id, parsed.extensionId, parsed.enabled)
    return ok(serializeClient(result))
  } catch (e) {
    return fail(e)
  }
}
