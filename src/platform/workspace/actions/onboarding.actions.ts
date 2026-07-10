"use server"

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"

export async function submitWorkspaceSetupProfileAction(formData: FormData) {
  const session = await loadSession()

  const country = formData.get("country") as string
  const currency = formData.get("currency") as string
  const timezone = formData.get("timezone") as string
  
  const businessType = formData.get("businessType") as string
  const teamSize = formData.get("teamSize") as string
  const locations = formData.get("locations") as string
  const maturity = formData.get("maturity") as string
  
  const primaryGoals = formData.getAll("primaryGoals") as string[]
  const bookingChannels = formData.getAll("bookingChannels") as string[]

  await db.workspaceSetupProfile.create({
    data: {
      workspaceId: session.workspace.id,
      businessType,
      teamSize,
      locations,
      maturity,
      primaryGoals: JSON.stringify(primaryGoals),
      bookingChannels: JSON.stringify(bookingChannels),
    }
  })

  // Update workspace settings and advance stage
  await db.workspace.update({
    where: { id: session.workspace.id },
    data: {
      country,
      currency,
      timezone,
      onboardingStage: "operational"
    }
  })

  redirect("/onboarding/magic")
}
