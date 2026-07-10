// AdoreU — Seed Script
// Creates a demo workspace with owner, roles, team, and working hours.
// Run: npx prisma db seed (or npm run db:seed)

import "dotenv/config"
import { PrismaClient, type TeamMemberRole } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({
  connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
})

const db = new PrismaClient({ adapter })

async function seed() {
  console.log("🌱 Seeding AdoreU database...")

  // 1. Create demo workspace
  const workspace = await db.workspace.upsert({
    where: { slug: "puzzles-salon" },
    update: {},
    create: {
      name: "Puzzles Salon",
      slug: "puzzles-salon",
      type: "salon",
      timezone: "Asia/Kolkata",
      currency: "INR",
    },
  })
  console.log(`  ✓ Workspace: ${workspace.name}`)

  // 2. Create demo user
  const user = await db.user.upsert({
    where: { email: "nisha@puzzles.salon" },
    update: {},
    create: {
      authId: "dev-seed-auth-001",
      email: "nisha@puzzles.salon",
      fullName: "Nisha",
    },
  })
  console.log(`  ✓ User: ${user.fullName}`)

  // 2.5 Seed Capabilities
  const capabilitiesData = [
    // Schedule
    { code: "schedule:view_all", domain: "schedule", displayName: "View all schedules" },
    { code: "schedule:view_own", domain: "schedule", displayName: "View own schedule" },
    { code: "schedule:create", domain: "schedule", displayName: "Create appointment" },
    { code: "schedule:modify", domain: "schedule", displayName: "Modify appointment" },
    { code: "schedule:delete", domain: "schedule", displayName: "Delete appointment", requiresApproval: true },

    // Checkout
    { code: "checkout:process_payment", domain: "checkout", displayName: "Process payment" },
    { code: "checkout:apply_discount", domain: "checkout", displayName: "Apply discount" },
    { code: "checkout:issue_refund", domain: "checkout", displayName: "Issue refund" },
    { code: "checkout:void", domain: "checkout", displayName: "Void transaction", requiresApproval: true },
    { code: "checkout:override_price", domain: "checkout", displayName: "Override pricing", requiresApproval: true },

    // Customers
    { code: "customer:delete", domain: "customer", displayName: "Delete customer", requiresApproval: true },

    // Staff
    { code: "staff:deactivate", domain: "staff", displayName: "Deactivate staff" },

    // Business
    { code: "business:settle_day", domain: "business", displayName: "Settle day" },

    // AI
    { code: "ai:view_recommendations", domain: "ai", displayName: "View AI recommendations" },
    { code: "ai:approve_actions", domain: "ai", displayName: "Approve AI actions" },
    { code: "ai:configure_trust_levels", domain: "ai", displayName: "Configure trust levels", requiresApproval: true },
    { code: "ai:override_trust_levels", domain: "ai", displayName: "Override trust levels", requiresApproval: true },
    { code: "ai:view_ai_audit_trail", domain: "ai", displayName: "View AI audit trail" },
  ];

  for (const cap of capabilitiesData) {
    await db.capability.upsert({
      where: { code: cap.code },
      update: { ...cap },
      create: { ...cap },
    });
  }
  console.log(`  ✓ Capabilities seeded`)

  // 3. Create system roles
  const ownerRole = await db.role.upsert({
    where: {
      workspaceId_name: {
        workspaceId: workspace.id,
        name: "owner",
      },
    },
    update: {
      experienceTemplate: "owner_experience"
    },
    create: {
      workspaceId: workspace.id,
      name: "owner",
      displayName: "Owner",
      experienceTemplate: "owner_experience",
      isSystem: true,
    },
  })

  const managerRole = await db.role.upsert({
    where: {
      workspaceId_name: {
        workspaceId: workspace.id,
        name: "manager",
      },
    },
    update: {
      experienceTemplate: "manager_experience"
    },
    create: {
      workspaceId: workspace.id,
      name: "manager",
      displayName: "Manager",
      experienceTemplate: "manager_experience",
      isSystem: true,
    },
  })

  const professionalRole = await db.role.upsert({
    where: {
      workspaceId_name: {
        workspaceId: workspace.id,
        name: "professional",
      },
    },
    update: {
      experienceTemplate: "professional_experience"
    },
    create: {
      workspaceId: workspace.id,
      name: "professional",
      displayName: "Professional",
      experienceTemplate: "professional_experience",
      isSystem: true,
    },
  })

  console.log(`  ✓ Roles: owner, manager, professional`)

  // Assign capabilities to Owner Role (Everything)
  for (const cap of capabilitiesData) {
    await db.roleCapability.upsert({
      where: { roleId_capabilityCode: { roleId: ownerRole.id, capabilityCode: cap.code } },
      update: {},
      create: {
        roleId: ownerRole.id,
        capabilityCode: cap.code,
        scope: "all"
      }
    });
  }

  // 4. Link user to workspace
  let membership = await db.userWorkspaceMembership.findFirst({
    where: { userId: user.id, workspaceId: workspace.id }
  })
  if (!membership) {
    membership = await db.userWorkspaceMembership.create({
      data: {
        userId: user.id,
        workspaceId: workspace.id,
        roleId: ownerRole.id,
        status: "active",
        isPrimaryOwner: true,
      },
    })
  }
  console.log(`  ✓ Membership: ${user.fullName} → Owner`)

  // 5. Create team members
  const teamMembers: { fullName: string; role: TeamMemberRole; userId?: string }[] = [
    { fullName: "Nisha", role: "owner", userId: user.id },
    { fullName: "Stella", role: "professional" },
    { fullName: "Robin", role: "professional" },
    { fullName: "Marshell", role: "professional" },
    { fullName: "Ted", role: "professional" },
  ]

  for (const member of teamMembers) {
    let existingMember = await db.teamMember.findFirst({
      where: { workspaceId: workspace.id, fullName: member.fullName }
    });
    
    if (!existingMember) {
      await db.teamMember.create({
        data: {
          workspaceId: workspace.id,
          fullName: member.fullName,
          role: member.role,
          userId: member.userId,
          status: "active",
        },
      })
    }
  }
  console.log(`  ✓ Team: ${teamMembers.map((m) => m.fullName).join(", ")}`)

  // 6. Create working hours (Mon-Sat 9:00-20:00, Sunday closed)
  const days = [
    { dayOfWeek: 0, opensAt: "09:00", closesAt: "20:00", isClosed: true },
    { dayOfWeek: 1, opensAt: "09:00", closesAt: "20:00", isClosed: false },
    { dayOfWeek: 2, opensAt: "09:00", closesAt: "20:00", isClosed: false },
    { dayOfWeek: 3, opensAt: "09:00", closesAt: "20:00", isClosed: false },
    { dayOfWeek: 4, opensAt: "09:00", closesAt: "20:00", isClosed: false },
    { dayOfWeek: 5, opensAt: "09:00", closesAt: "20:00", isClosed: false },
    { dayOfWeek: 6, opensAt: "09:00", closesAt: "20:00", isClosed: false },
  ]

  for (const day of days) {
    await db.workingHour.upsert({
      where: {
        workspaceId_dayOfWeek: {
          workspaceId: workspace.id,
          dayOfWeek: day.dayOfWeek,
        },
      },
      update: {},
      create: {
        workspaceId: workspace.id,
        ...day,
      },
    })
  }
  console.log(`  ✓ Working hours: Mon-Sat 9:00-20:00, Sun closed`)

  // 7. Create onboarding progress
  await db.onboardingProgress.upsert({
    where: { workspaceId: workspace.id },
    update: {},
    create: {
      workspaceId: workspace.id,
      stage: "setup",
      completedSteps: JSON.stringify(["account_created", "team_added"]),
      pendingSteps: JSON.stringify(["add_services", "set_working_hours", "first_appointment"]),
      completionPercentage: 40,
    },
  })
  console.log(`  ✓ Onboarding: 40% complete`)

  console.log("\n✅ Seed complete.")
}

seed()
  .catch((e) => {
    console.error("❌ Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
