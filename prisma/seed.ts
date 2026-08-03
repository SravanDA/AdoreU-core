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

  // 2.5 Ensure capabilities are seeded
  console.log("  ✓ Capabilities should be seeded via seed-capabilities.ts first")
  const allCaps = await db.capability.findMany();
  if (allCaps.length === 0) {
    console.warn("  ⚠️ No capabilities found! Run seed-capabilities.ts first.");
  }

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

  
  // Create Receptionist role which was missing
  const receptionistRole = await db.role.upsert({
    where: { workspaceId_name: { workspaceId: workspace.id, name: "receptionist" } },
    update: { experienceTemplate: "reception_experience" },
    create: {
      workspaceId: workspace.id,
      name: "receptionist",
      displayName: "Receptionist",
      experienceTemplate: "reception_experience",
      isSystem: true,
    },
  })

  // Seed role capabilities
  const ALL_CAPS = allCaps.map(c => c.code);
  const ROLE_CAPABILITY_DEFAULTS = {
    owner: { capabilities: ALL_CAPS, scope: "all" },
    manager: { 
      capabilities: ALL_CAPS.filter(c => !c.startsWith("account_settings:") && !c.startsWith("business_settings:") && !c.startsWith("data_migration:") && !c.startsWith("system_updates:")), 
      scope: "all" 
    },
    receptionist: {
      capabilities: ALL_CAPS.filter(c => c.startsWith("calendar:") || c.startsWith("sales_billing:") || c.startsWith("clients:") || c.startsWith("appointments:") || c.startsWith("checkout:") || c.startsWith("billing:") || c.startsWith("customer:")),
      scope: "all"
    },
    professional: {
      capabilities: ALL_CAPS.filter(c => c.includes("appointment.view") || c.includes("appointment.edit") || c.includes("quick_sale") || c.includes("customer.view")),
      scope: "own"
    }
  }

  const roleEntities = {
    owner: ownerRole,
    manager: managerRole,
    receptionist: receptionistRole,
    professional: professionalRole
  }

  for (const [roleName, defaults] of Object.entries(ROLE_CAPABILITY_DEFAULTS)) {
    const role = roleEntities[roleName as keyof typeof roleEntities];
    // Delete existing
    await db.roleCapability.deleteMany({ where: { roleId: role.id } });
    
    // Create new
    if (defaults.capabilities.length > 0) {
      await db.roleCapability.createMany({
        data: defaults.capabilities.map(capCode => ({
          roleId: role.id,
          capabilityCode: capCode,
          scope: defaults.scope
        }))
      })
    }
  }
  
  console.log("  ✓ Assigned capabilities to roles based on Phase 3 defaults")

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
  const teamMembers: { fullName: string; roleLegacy: any; roleId: string; userId?: string }[] = [
    { fullName: "Joy", roleLegacy: "receptionist", roleId: receptionistRole.id },
    { fullName: "Nisha", roleLegacy: "owner", roleId: ownerRole.id, userId: user.id },
    { fullName: "Stella", roleLegacy: "professional", roleId: professionalRole.id },
    { fullName: "Robin", roleLegacy: "professional", roleId: professionalRole.id },
    { fullName: "Marshell", roleLegacy: "professional", roleId: professionalRole.id },
    { fullName: "Ted", roleLegacy: "professional", roleId: professionalRole.id },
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
          roleLegacy: member.roleLegacy,
          roleId: member.roleId,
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
