const fs = require('fs');

const seedContent = fs.readFileSync('prisma/seed.ts', 'utf8');

// Replace the capabilitiesData logic
// Find the block starting at 2.5 Seed Capabilities and ending before 3. Create system roles

const startMarker = "// 2.5 Seed Capabilities";
const endMarker = "// 3. Create system roles";

const startIndex = seedContent.indexOf(startMarker);
const endIndex = seedContent.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
  console.log("Could not find markers in seed.ts");
  process.exit(1);
}

const replacement = `// 2.5 Ensure capabilities are seeded
  console.log("  ✓ Capabilities should be seeded via seed-capabilities.ts first")
  const allCaps = await db.capability.findMany();
  if (allCaps.length === 0) {
    console.warn("  ⚠️ No capabilities found! Run seed-capabilities.ts first.");
  }

  `;

let newSeed = seedContent.slice(0, startIndex) + replacement + seedContent.slice(endIndex);

fs.writeFileSync('prisma/seed.ts', newSeed);
console.log("Updated 2.5 section");
