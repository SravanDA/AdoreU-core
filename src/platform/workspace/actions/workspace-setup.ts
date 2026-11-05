import { db } from "@/lib/db"

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50) + "-" + Math.random().toString(36).slice(2, 6)
}

export async function setupNewWorkspace({
  authUserId,
  email,
  fullName,
  businessName,
  mobileNumber,
}: {
  authUserId: string
  email: string
  fullName: string
  businessName: string
  mobileNumber: string
}) {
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

    return { success: true, workspaceId: workspace.id }
  } catch (dbError: any) {
    console.error("[WorkspaceSetup] Database error:", dbError)
    return { error: dbError?.message || "Failed to set up workspace. Please ensure your database is running and migrated." }
  }
}
