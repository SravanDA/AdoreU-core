import { PrismaClient } from "@prisma/client"
import { ProjectionEngineService } from "../src/domains/intelligence/projections/projection-engine.service"

const prisma = new PrismaClient()

async function main() {
  console.log("Starting CustomerLifecycle Backfill...")

  const workspaces = await prisma.workspace.findMany()

  for (const ws of workspaces) {
    console.log(`Backfilling workspace: ${ws.name} (${ws.id})`)
    const customers = await prisma.customer.findMany({
      where: { workspaceId: ws.id },
      select: { id: true }
    })

    console.log(`Found ${customers.length} customers in workspace. Processing...`)

    let processed = 0
    for (const customer of customers) {
      try {
        await ProjectionEngineService.recalculateCustomer(ws.id, customer.id)
        processed++
        if (processed % 100 === 0) {
          console.log(`Processed ${processed}/${customers.length} customers.`)
        }
      } catch (err) {
        console.error(`Failed to process customer ${customer.id}:`, err)
      }
    }
  }

  console.log("Backfill complete.")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
