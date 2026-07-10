import fs from 'fs';
const envFile = fs.readFileSync('.env', 'utf8');
envFile.split('\n').forEach(line => {
  if (line && !line.startsWith('#')) {
    const [key, ...valueParts] = line.split('=');
    const value = valueParts.join('=');
    if (key && value) {
      process.env[key.trim()] = value.trim().replace(/^"|"$/g, '');
    }
  }
});

const INVICIBLE_CHARACTERS = [
  "Mark Grayson",
  "Nolan Grayson",
  "Samantha Eve Wilkins",
  "Debbie Grayson",
  "Cecil Stedman",
  "Allen the Alien",
  "Rex Sloan",
  "Kate Cha",
  "Shrinking Rae",
  "Amanda Monster Girl",
  "Rudy Conners",
  "Black Samson",
  "The Immortal",
  "William Clockwell",
  "Amber Bennett",
  "Angstrom Levy",
  "Battle Beast",
  "Mauler Twin 1",
  "Mauler Twin 2",
  "Titan",
  "Machine Head",
  "Damien Darkblood",
  "Thaedus",
  "Space Racer",
  "Donald Ferguson"
]

let db: any;

async function main() {
  console.log("Starting DB update...")

  const imported = await import("../src/lib/db")
  db = imported.db

  // Get first workspace
  const workspace = await db.workspace.findFirst()
  if (!workspace) {
    console.log("No workspace found.")
    return
  }
  
  const workspaceId = workspace.id

  console.log("Deleting all existing customers and related data via TRUNCATE CASCADE...")
  try {
    // TRUNCATE with CASCADE automatically removes all dependent rows across all tables in Postgres
    await db.$executeRawUnsafe('TRUNCATE TABLE "customers" CASCADE;')
    console.log("Deleted successfully.")
  } catch(e) {
    console.log("Failed to delete records.")
    console.error(e)
    return
  }

  console.log("Creating 25 Invincible characters...")
  
  let i = 0
  for (const name of INVICIBLE_CHARACTERS) {
    await db.customer.create({
      data: {
        workspaceId,
        fullName: name,
        phone: `555-01${i.toString().padStart(2, '0')}`,
        email: `${name.toLowerCase().replace(/ /g, '.')}@invincible.earth`,
        gender: i % 2 === 0 ? "male" : "female",
        totalVisits: Math.floor(Math.random() * 20),
        lifetimeValue: Math.floor(Math.random() * 5000),
        relationshipHealth: i % 3 === 0 ? "at_risk" : "active",
        status: "active"
      }
    })
    i++
  }

  console.log("Success! 25 Invincible characters created.")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    if (db) await db.$disconnect()
  })
