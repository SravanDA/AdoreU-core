// AdoreU — Auth Actions (Server Actions)
// Source: Engineering Constitution — Server Actions orchestrate. Services decide.

"use server"

import { createClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50) + "-" + Math.random().toString(36).slice(2, 6)
}

export async function signUp(formData: FormData) {
  const supabase = await createClient()

  const fullName = formData.get("fullName") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const businessName = formData.get("businessName") as string

  if (!fullName || !email || !password || !businessName) {
    return { error: "All fields are required" }
  }

  // 1. Create Supabase auth user
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  })

  if (authError) {
    return { error: authError.message }
  }

  if (!authData.user) {
    return { error: "Failed to create account" }
  }

  try {
    // 2. Create user record in our database
    const user = await db.user.create({
      data: {
        authId: authData.user.id,
        email,
        fullName,
      },
    })

    // 3. Create workspace
    const workspace = await db.workspace.create({
      data: {
        name: businessName,
        slug: generateSlug(businessName),
        type: "salon", // Default; can be changed in workspace settings
      },
    })

    // 4. Create default Owner role
    const ownerRole = await db.role.create({
      data: {
        workspaceId: workspace.id,
        name: "owner",
        displayName: "Owner",
        permissions: JSON.stringify({
          "*": true, // Owner has all permissions
        }),
        isSystem: true,
      },
    })

    // 5. Create additional system roles
    await db.role.createMany({
      data: [
        {
          workspaceId: workspace.id,
          name: "manager",
          displayName: "Manager",
          permissions: JSON.stringify({
            today: true,
            schedule: true,
            relationships: true,
            business: true,
            workspace: "limited",
          }),
          isSystem: true,
        },
        {
          workspaceId: workspace.id,
          name: "receptionist",
          displayName: "Receptionist",
          permissions: JSON.stringify({
            schedule: true,
            relationships: true,
            workspace: "limited",
          }),
          isSystem: true,
        },
        {
          workspaceId: workspace.id,
          name: "professional",
          displayName: "Professional",
          permissions: JSON.stringify({
            today: "my_day",
            schedule: "my_schedule",
            relationships: "my_clients",
          }),
          isSystem: true,
        },
      ],
    })

    // 6. Link user to workspace as Owner
    await db.userWorkspaceMembership.create({
      data: {
        userId: user.id,
        workspaceId: workspace.id,
        roleId: ownerRole.id,
        status: "active",
      },
    })

    // 7. Create team member for the owner
    await db.teamMember.create({
      data: {
        workspaceId: workspace.id,
        userId: user.id,
        fullName,
        role: "owner",
        status: "active",
      },
    })

    // 8. Create default working hours (Mon-Sat 9:00-20:00)
    const defaultHours = [
      { dayOfWeek: 0, opensAt: "09:00", closesAt: "20:00", isClosed: true },  // Sunday
      { dayOfWeek: 1, opensAt: "09:00", closesAt: "20:00", isClosed: false }, // Monday
      { dayOfWeek: 2, opensAt: "09:00", closesAt: "20:00", isClosed: false }, // Tuesday
      { dayOfWeek: 3, opensAt: "09:00", closesAt: "20:00", isClosed: false }, // Wednesday
      { dayOfWeek: 4, opensAt: "09:00", closesAt: "20:00", isClosed: false }, // Thursday
      { dayOfWeek: 5, opensAt: "09:00", closesAt: "20:00", isClosed: false }, // Friday
      { dayOfWeek: 6, opensAt: "09:00", closesAt: "20:00", isClosed: false }, // Saturday
    ]

    await db.workingHour.createMany({
      data: defaultHours.map((h) => ({
        workspaceId: workspace.id,
        ...h,
      })),
    })

    // 9. Create onboarding progress tracker
    await db.onboardingProgress.create({
      data: {
        workspaceId: workspace.id,
        stage: "setup",
        completedSteps: JSON.stringify(["account_created"]),
        pendingSteps: JSON.stringify([
          "add_services",
          "add_team",
          "set_working_hours",
          "first_appointment",
        ]),
        completionPercentage: 20,
      },
    })
  } catch (dbError) {
    console.error("[SignUp] Database error:", dbError)
    return { error: "Failed to set up workspace. Please try again." }
  }

  revalidatePath("/", "layout")
  redirect("/today")
}

export async function signIn(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return { error: "Email and password are required" }
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/", "layout")
  redirect("/today")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}
