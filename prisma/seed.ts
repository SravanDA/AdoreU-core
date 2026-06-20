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

  // 3. Create system roles
  const ownerRole = await db.role.upsert({
    where: {
      workspaceId_name: {
        workspaceId: workspace.id,
        name: "owner",
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: "owner",
      displayName: "Owner",
      permissions: JSON.stringify({ "*": true }),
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
    update: {},
    create: {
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
  })

  const professionalRole = await db.role.upsert({
    where: {
      workspaceId_name: {
        workspaceId: workspace.id,
        name: "professional",
      },
    },
    update: {},
    create: {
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
  })

  console.log(`  ✓ Roles: owner, manager, professional`)

  // 4. Link user to workspace
  await db.userWorkspaceMembership.upsert({
    where: {
      userId_workspaceId: {
        userId: user.id,
        workspaceId: workspace.id,
      },
    },
    update: {},
    create: {
      userId: user.id,
      workspaceId: workspace.id,
      roleId: ownerRole.id,
      status: "active",
    },
  })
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
    await db.teamMember.upsert({
      where: {
        workspaceId_fullName: {
          workspaceId: workspace.id,
          fullName: member.fullName,
        },
      },
      update: {},
      create: {
        workspaceId: workspace.id,
        fullName: member.fullName,
        role: member.role,
        userId: member.userId,
        status: "active",
      },
    })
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
