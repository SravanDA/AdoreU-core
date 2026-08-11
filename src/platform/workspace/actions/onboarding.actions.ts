"use server"

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"

export async function submitWorkspaceSetupProfileAction(formData: FormData) {
  const session = await loadSession()

  // Required core identity fields
  const businessType = formData.get("businessType") as string
  
  // Locale details (now auto-detected/confirmed, so we expect them)
  const country = formData.get("country") as string || "US"
  const currency = formData.get("currency") as string || "USD"
  const timezone = formData.get("timezone") as string || "UTC"
  
  // Optional/Deferred fields (collected later in-app)
  const teamSize = (formData.get("teamSize") as string) || "SOLO"
  const locations = (formData.get("locations") as string) || "SINGLE"
  const maturity = (formData.get("maturity") as string) || "ESTABLISHED"
  
  const primaryGoals = formData.getAll("primaryGoals") as string[]
  const bookingChannels = formData.getAll("bookingChannels") as string[]

  // Skip DB operations for the mock dev session to prevent foreign key errors during UI testing
  if (session.workspace.id === "dev-workspace-001") {
    redirect("/onboarding/magic")
  }

  await db.workspaceSetupProfile.upsert({
    where: { workspaceId: session.workspace.id },
    update: {
      businessType,
      teamSize,
      locations,
      maturity,
      primaryGoals: JSON.stringify(primaryGoals.length ? primaryGoals : ["Better Operations"]),
      bookingChannels: JSON.stringify(bookingChannels.length ? bookingChannels : ["Direct"]),
    },
    create: {
      workspaceId: session.workspace.id,
      businessType,
      teamSize,
      locations,
      maturity,
      primaryGoals: JSON.stringify(primaryGoals.length ? primaryGoals : ["Better Operations"]),
      bookingChannels: JSON.stringify(bookingChannels.length ? bookingChannels : ["Direct"]),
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
