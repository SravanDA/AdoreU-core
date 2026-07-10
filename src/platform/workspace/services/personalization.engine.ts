// AdoreU — Workspace Personalization Engine
// Transforms static software into a dynamic, context-aware concierge based on onboarding data.

import { WorkspaceSetupProfile } from "@prisma/client"

export type BusinessArchetype = "solo_artist" | "growth_clinic" | "premium_salon" | "enterprise_chain"

export interface WorkspacePersonalization {
  archetype: BusinessArchetype
  primaryFocus: string
  suggestedAction: string
  copyOverrides: {
    guestTerm: string
    serviceTerm: string
    teamTerm: string
    dashboardTerm: string
  }
  featureToggles: {
    enableAdvancedJourneys: boolean
    enableComplexCommissions: boolean
    enableMultiLocation: boolean
  }
}

export function generatePersonalization(profile: WorkspaceSetupProfile | null): WorkspacePersonalization {
  // Default (No Profile)
  if (!profile) {
    return {
      archetype: "premium_salon",
      primaryFocus: "Relationship Building",
      suggestedAction: "Add your first guest",
      copyOverrides: {
        guestTerm: "Guest",
        serviceTerm: "Service",
        teamTerm: "Professional",
        dashboardTerm: "Today",
      },
      featureToggles: {
        enableAdvancedJourneys: true,
        enableComplexCommissions: true,
        enableMultiLocation: false,
      }
    }
  }

  const isSolo = profile.teamSize === "Solo"
  const isMulti = profile.locations === "Multi Location"
  const isMedSpa = profile.businessType === "Med Spa" || profile.businessType === "Beauty Clinic"
  
  let archetype: BusinessArchetype = "premium_salon"
  if (isSolo) archetype = "solo_artist"
  else if (isMulti) archetype = "enterprise_chain"
  else if (isMedSpa) archetype = "growth_clinic"

  let primaryFocus = "Relationship Building"
  const goals = JSON.parse(profile.primaryGoals as string) as string[]
  if (goals.includes("More Bookings")) primaryFocus = "Schedule Maximization"
  if (goals.includes("Better Operations")) primaryFocus = "Frictionless Operations"
  if (goals.includes("Expansion")) primaryFocus = "Scale Readiness"

  return {
    archetype,
    primaryFocus,
    suggestedAction: isSolo ? "Set your availability" : "Invite your team",
    copyOverrides: {
      guestTerm: isMedSpa ? "Patient" : "Guest",
      serviceTerm: isMedSpa ? "Treatment" : "Service",
      teamTerm: isSolo ? "Artist" : "Professional",
      dashboardTerm: "Today",
    },
    featureToggles: {
      enableAdvancedJourneys: isMedSpa || profile.maturity === "Enterprise",
      enableComplexCommissions: !isSolo,
      enableMultiLocation: isMulti,
    }
  }
}
