const fs = require('fs');
const seedContent = fs.readFileSync('prisma/seed.ts', 'utf8');

const startMarker = "// Assign capabilities to Owner Role (Everything)";
const endMarker = "// 4. Link user to workspace";

const startIndex = seedContent.indexOf(startMarker);
const endIndex = seedContent.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.log("Could not find markers for step 3 in seed.ts");
  process.exit(1);
}

const replacement = `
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
    const role = roleEntities[roleName];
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

  `;

let newSeed = seedContent.slice(0, startIndex) + replacement + seedContent.slice(endIndex);

// Also need to add receptionist to team members so it doesn't fail
newSeed = newSeed.replace('const teamMembers: { fullName: string; roleLegacy: any; roleId: string; userId?: string }[] = [', 
  'const teamMembers: { fullName: string; roleLegacy: any; roleId: string; userId?: string }[] = [\n    { fullName: "Joy", roleLegacy: "receptionist", roleId: receptionistRole.id },');

fs.writeFileSync('prisma/seed.ts', newSeed);
console.log("Updated role assignment section");
