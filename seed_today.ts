import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { DemoGeneratorService } from "./scripts/demo/services/demo-generator.service"

const adapter = new PrismaPg({
  connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
})
const db = new PrismaClient({ adapter })

async function run() {
  const workspace = await db.workspace.findUnique({ where: { slug: "puzzles-salon" } })
  if (!workspace) {
    console.log("No workspace found. Run npm run db:seed first.")
    return
  }
  
  console.log(`Generating appointments for workspace: ${workspace.id}`)
  
  // Clean up any old simulation data
  await db.appointment.deleteMany({
    where: { workspaceId: workspace.id }
  })
  
  const today = new Date()
  await DemoGeneratorService.generateDay(workspace.id, today, 18)
  
  console.log("Done! Engine started.")
  process.exit(0)
}

run().catch(console.error)
