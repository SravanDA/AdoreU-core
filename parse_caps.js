import fs from 'fs';
import path from 'path';

const mdPath = '/Users/srvns/Desktop/KPI Dashboard/Access_Control_Restructured (2).md';
const content = fs.readFileSync(mdPath, 'utf8');

const lines = content.split('\n');

let currentDomain = '';
let currentSubHeading = '';
const capabilities = [];

let sortOrder = 0;

for (const line of lines) {
  if (line.startsWith('## HEADING:')) {
    currentDomain = line.replace('## HEADING:', '').trim();
    currentSubHeading = '';
    sortOrder = 0;
  } else if (line.startsWith('### ↳ Sub-heading:')) {
    currentSubHeading = line.replace('### ↳ Sub-heading:', '').trim();
    sortOrder = 0;
  } else if (line.startsWith('|') && !line.includes('| # |') && !line.includes('|---|') && !line.includes('| Parent |')) {
    const parts = line.split('|').map(p => p.trim());
    if (parts.length >= 6) {
      const permissionNameStr = parts[2];
      const tagStr = parts[3];
      const tierStr = parts[4];
      const descStr = parts[5];
      
      // Extract permission name
      let displayName = permissionNameStr.replace(/\*\*/g, '').trim();
      
      if (displayName && tagStr !== '[REMOVE]' && tierStr && (tierStr === 'LOW' || tierStr === 'MID' || tierStr === 'HIGH')) {
        sortOrder++;
        
        let code = `${currentDomain.toLowerCase().replace(/[^a-z0-9]+/g, '_')}:${currentSubHeading.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.${displayName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
        
        capabilities.push({
          code,
          domain: currentDomain,
          moduleSlug: currentDomain,
          subHeading: currentSubHeading || null,
          displayName: displayName,
          tier: tierStr,
          description: descStr,
          sortOrder
        });
      }
    }
  }
}

const outStr = `import { db } from "../src/lib/db"

async function main() {
  const capabilities = ${JSON.stringify(capabilities, null, 2)};

  console.log(\`Seeding \${capabilities.length} capabilities...\`);

  for (const cap of capabilities) {
    await db.capability.upsert({
      where: { code: cap.code },
      update: {
        domain: cap.domain,
        moduleSlug: cap.moduleSlug,
        subHeading: cap.subHeading,
        displayName: cap.displayName,
        description: cap.description,
        tier: cap.tier as any,
        sortOrder: cap.sortOrder
      },
      create: {
        code: cap.code,
        domain: cap.domain,
        moduleSlug: cap.moduleSlug,
        subHeading: cap.subHeading,
        displayName: cap.displayName,
        description: cap.description,
        tier: cap.tier as any,
        sortOrder: cap.sortOrder
      }
    })
  }

  console.log("Seeded capabilities!")
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
`;

fs.writeFileSync('./prisma/seed-capabilities.ts', outStr);
console.log(`Parsed ${capabilities.length} capabilities and generated seed-capabilities.ts`);
