import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({
  connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
})
const prisma = new PrismaClient({ adapter })

async function main() {
  const workspace = await prisma.workspace.findFirst()
  if (!workspace) throw new Error("No workspace found")
  const workspaceId = workspace.id

  const service = await prisma.service.findFirst({ where: { workspaceId } })
  if (!service) throw new Error("No service found")

  console.log("Setting up Inventory Test for workspace:", workspace.name)

  // 1. Create Consumable Product
  const consumable = await prisma.product.create({
    data: {
      workspaceId,
      name: "Premium Keratin Treatment",
      type: "consumable",
      price: 0,
      inventoryItem: {
        create: {
          workspaceId,
          currentStock: 10,
          minStock: 2,
          unit: "ml",
        }
      },
      stockMovements: {
        create: {
          workspaceId,
          type: "opening_stock",
          quantity: 10,
          sourceType: "OpeningStock",
          note: "Initial test stock"
        }
      }
    }
  })
  console.log("Created consumable:", consumable.name)

  // 2. Map Consumable to Service
  await prisma.serviceProduct.create({
    data: {
      workspaceId,
      serviceId: service.id,
      productId: consumable.id,
      quantityConsumed: 2.5, // uses 2.5ml per service
    }
  })
  console.log(`Mapped 2.5ml of ${consumable.name} to ${service.name}`)

  // 3. Create Retail Product
  const retail = await prisma.product.create({
    data: {
      workspaceId,
      name: "Luxury Keratin Shampoo Bottle",
      type: "retail",
      price: 1500,
      inventoryItem: {
        create: {
          workspaceId,
          currentStock: 5,
          minStock: 1,
          unit: "units",
        }
      },
      stockMovements: {
        create: {
          workspaceId,
          type: "opening_stock",
          quantity: 5,
          sourceType: "OpeningStock",
          note: "Initial test stock"
        }
      }
    }
  })
  console.log("Created retail product:", retail.name)

  console.log("\nSuccess! Inventory data seeded.")
  console.log("To test:")
  console.log(`1. Book and complete an appointment for "${service.name}". The stock of "${consumable.name}" should decrease by 2.5.`)
  console.log(`2. Checkout and add "${retail.name}" to the bill. The stock of "${retail.name}" should decrease by 1.`)
}

main().catch(console.error).finally(() => prisma.$disconnect())
