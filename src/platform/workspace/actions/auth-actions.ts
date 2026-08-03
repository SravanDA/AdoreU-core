"use server"

// AdoreU — Auth Actions (Server Actions)
// Source: Engineering Constitution — Server Actions orchestrate. Services decide.



import { createClient } from "@/lib/supabase/server"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { redis } from "@/lib/queue/redis"
import { headers } from "next/headers"

async function checkRateLimit(ip: string, action: string, limit: number, windowSecs: number) {
  const key = `ratelimit:${action}:${ip}`
  const current = await redis.incr(key)
  if (current === 1) {
    await redis.expire(key, windowSecs)
  }
  return current <= limit
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50) + "-" + Math.random().toString(36).slice(2, 6)
}

export async function signUp(formData: FormData) {
  const headersList = await headers()
  const ip = headersList.get("x-forwarded-for") || "unknown"
  const isAllowed = await checkRateLimit(ip, "signup", 5, 3600) // 5 signups per hour per IP

  if (!isAllowed) {
    return { error: "Too many attempts. Please try again later." }
  }

  const supabase = await createClient()

  const fullName = formData.get("fullName") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const businessName = formData.get("businessName") as string
  const mobileNumber = formData.get("mobileNumber") as string

  if (!fullName || !email || !password || !businessName) {
    return { error: "All fields are required" }
  }

  // 0. Check if user already exists
  const existingUser = await db.user.findFirst({ 
    where: { 
      email: { equals: email, mode: 'insensitive' } 
    } 
  })
  
  if (existingUser) {
    return { error: "An account with this email already exists. Please sign in." }
  }

  const isDevBypass = process.env.DEV_BYPASS_AUTH === "true"
  let authUserId = ""

  if (isDevBypass) {
    authUserId = `mock-auth-${Date.now()}`
  } else {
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
    
    authUserId = authData.user.id
  }

  try {
    // 2. Create or find user record in our database
    let user = await db.user.findUnique({ where: { authId: authUserId } })
    if (!user) {
      user = await db.user.create({
        data: {
          authId: authUserId,
          email,
          fullName,
          phone: mobileNumber,
        },
      })
    }

    // 3. Create workspace
    const workspace = await db.workspace.create({
      data: {
        name: businessName,
        slug: generateSlug(businessName),
        type: "salon", // Default; can be changed in workspace settings
        // country, currency, timezone are now handled via DB defaults and later by the onboarding wizard
      },
    })

    // 4. Create default Owner role
    const ownerRole = await db.role.create({
      data: {
        workspaceId: workspace.id,
        name: "owner",
        displayName: "Owner",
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
          isSystem: true,
        },
        {
          workspaceId: workspace.id,
          name: "receptionist",
          displayName: "Receptionist",
          isSystem: true,
        },
        {
          workspaceId: workspace.id,
          name: "professional",
          displayName: "Professional",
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
        roleLegacy: "owner",
        roleId: ownerRole.id,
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

    // 10. Seed default Tax Categories and Rates for India GST
    const serviceTax = await db.taxCategory.create({
      data: {
        workspaceId: workspace.id,
        name: "Beauty Services (5% GST)",
        isDefault: true,
        isTaxInclusive: true, // Common in salons
        rates: {
          create: [
            { name: "CGST", percentage: 2.5 },
            { name: "SGST", percentage: 2.5 },
          ]
        }
      }
    })

    const productTax = await db.taxCategory.create({
      data: {
        workspaceId: workspace.id,
        name: "Retail Products (18% GST)",
        isDefault: false,
        isTaxInclusive: true,
        rates: {
          create: [
            { name: "CGST", percentage: 9 },
            { name: "SGST", percentage: 9 },
          ]
        }
      }
    })

  } catch (dbError) {
    console.error("[SignUp] Database error:", dbError)
    return { error: "Failed to set up workspace. Please try again." }
  }

  if (isDevBypass) {
    const { cookies } = await import("next/headers")
    const cookieStore = await cookies()
    cookieStore.set("adoreu_mock_auth_id", authUserId)

    // Automatically seed the workspace so the dashboard is alive
    const { DemoGeneratorService } = await import("@/scripts/demo/services/demo-generator.service")
    const { db } = await import("@/lib/db")
    const userWorkspace = await db.user.findUnique({ where: { authId: authUserId }, include: { memberships: { include: { workspace: true } } } })
    if (userWorkspace?.memberships[0]?.workspace?.id) {
      await DemoGeneratorService.seedNewWorkspace(userWorkspace.memberships[0].workspace.id).catch(err => {
        console.error("[SignUp] Failed to auto-seed workspace:", err)
      })
    }
  }

  revalidatePath("/", "layout")
  revalidatePath("/", "layout")
  redirect("/onboarding/discovery")
}

export async function signIn(formData: FormData) {
  const headersList = await headers()
  const ip = headersList.get("x-forwarded-for") || "unknown"
  const isAllowed = await checkRateLimit(ip, "signin", 20, 3600) // 20 signins per hour per IP

  if (!isAllowed) {
    return { error: "Too many attempts. Please try again later." }
  }

  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return { error: "Email and password are required" }
  }

  const isDevBypass = process.env.DEV_BYPASS_AUTH === "true"

  if (isDevBypass) {
    let targetEmail = email

    if (email === "dev@salon.com") {
      targetEmail = "nisha@puzzles.salon"
    } else if (email === "staff@salon.com" && password === "Salon@123") {
      const puzzlesWorkspace = await db.workspace.findFirst({ where: { slug: "puzzles-salon" } })
      if (!puzzlesWorkspace) return { error: "Demo workspace not found" }
      
      let staffUser = await db.user.findFirst({ where: { email: "staff@salon.com" } })
      if (!staffUser) {
        staffUser = await db.user.create({
          data: {
            authId: "staff-auth-001",
            email: "staff@salon.com",
            fullName: "Staff Member"
          }
        })
        const profRole = await db.role.findFirst({ where: { workspaceId: puzzlesWorkspace.id, name: "professional" } })
        await db.userWorkspaceMembership.create({
          data: {
            userId: staffUser.id,
            workspaceId: puzzlesWorkspace.id,
            roleId: profRole!.id,
            status: "active"
          }
        })
        await db.teamMember.create({
          data: {
            workspaceId: puzzlesWorkspace.id,
            userId: staffUser.id,
            fullName: "Staff Member",
            roleLegacy: "professional",
            roleId: profRole!.id,
            status: "active"
          }
        })
      }
      targetEmail = "staff@salon.com"
    }

    const user = await db.user.findFirst({
      where: { email: { equals: targetEmail, mode: 'insensitive' } }
    })

    if (!user) {
      return { error: "Invalid login credentials" }
    }

    const { cookies } = await import("next/headers")
    const cookieStore = await cookies()
    cookieStore.set("adoreu_mock_auth_id", user.authId)
  } else {
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return { error: error.message }
    }
  }

  revalidatePath("/", "layout")
  
  // We're redirecting to calendar as the default landing page per request.
  if (email === "dev@salon.com") {
    redirect("/calendar")
  }
  
  redirect("/calendar")
}

export async function signOut() {
  const isDevBypass = process.env.DEV_BYPASS_AUTH === "true"
  
  if (isDevBypass) {
    const { cookies } = await import("next/headers")
    const cookieStore = await cookies()
    cookieStore.delete("adoreu_mock_auth_id")
  } else {
    const supabase = await createClient()
    await supabase.auth.signOut()
  }
  
  redirect("/login?clear=1")
}
