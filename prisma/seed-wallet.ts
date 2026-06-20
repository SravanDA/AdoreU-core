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
  
  // Find test customer
  const customer = await prisma.customer.findFirst({ where: { workspaceId } })
  if (!customer) throw new Error("No customer found")
  if (!customer) throw new Error("No customer found")

  const service = await prisma.service.findFirst({ where: { workspaceId } })
  if (!service) throw new Error("No service found")

  console.log("Seeding wallet for:", customer.fullName)

  // 1. Create Membership Plan
  const plan = await prisma.membershipPlan.create({
    data: {
      workspaceId,
      name: "Gold Member",
      description: "20% off all services",
      billingCycle: "monthly",
      price: 2000,
      validityDays: 30,
      benefits: {
        create: {
          workspaceId,
          benefitType: "discount_percentage",
          value: 20,
        }
      }
    }
  })

  // 2. Issue Membership to Customer
  const today = new Date()
  const nextMonth = new Date()
  nextMonth.setDate(nextMonth.getDate() + 30)

  await prisma.customerMembership.create({
    data: {
      workspaceId,
      customerId: customer.id,
      planId: plan.id,
      status: "active",
      startDate: today,
      endDate: nextMonth,
      paidAmount: 2000,
    }
  })

  // 3. Create Package Definition
  const pkgDef = await prisma.packageDefinition.create({
    data: {
      workspaceId,
      name: `5x ${service.name} Package`,
      description: "Buy 4 get 1 free",
      price: Number(service.price) * 4,
      validityDays: 180,
      packageServices: {
        create: {
          workspaceId,
          serviceId: service.id,
          sessionCount: 5
        }
      }
    }
  })

  // 4. Issue Package to Customer
  const sixMonths = new Date()
  sixMonths.setDate(sixMonths.getDate() + 180)

  await prisma.customerPackage.create({
    data: {
      workspaceId,
      customerId: customer.id,
      packageId: pkgDef.id,
      status: "active",
      startDate: today,
      expiryDate: sixMonths,
      paidAmount: Number(service.price) * 4,
    }
  })

  console.log("Wallet seeded successfully!")
}

main().catch(console.error).finally(() => prisma.$disconnect())
