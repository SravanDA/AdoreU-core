"use server"

import { revalidatePath } from "next/cache"
import { waitlistRepository, CreateWaitlistEntryInput } from "../repositories/waitlist.repository"

export async function addWaitlistEntryAction(workspaceId: string, input: CreateWaitlistEntryInput) {
  const result = await waitlistRepository.add(workspaceId, input)
  revalidatePath('/owner/today')
  return result
}

export async function fulfillWaitlistEntryAction(workspaceId: string, id: string) {
  const result = await waitlistRepository.fulfill(workspaceId, id)
  revalidatePath('/owner/today')
  return result
}

export async function cancelWaitlistEntryAction(workspaceId: string, id: string) {
  const result = await waitlistRepository.cancel(workspaceId, id)
  revalidatePath('/owner/today')
  return result
}
