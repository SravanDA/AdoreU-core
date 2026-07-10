import "dotenv/config"
import { PrismaClient, CustomerSource, CustomerStatus, AppointmentStatus, AppointmentType, InvoiceStatus, DiscountType } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { faker } from "@faker-js/faker"

const adapter = new PrismaPg({
  connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
})
const db = new PrismaClient({ adapter })

async function seedMassive() {
  console.log("🌱 Starting Massive Seed Script...")

  const workspace = await db.workspace.findUnique({ where: { slug: "puzzles-salon" } })
  if (!workspace) throw new Error("Workspace 'puzzles-salon' not found. Run regular seed first.")

  const staff = await db.teamMember.findMany({ where: { workspaceId: workspace.id } })
  if (staff.length === 0) throw new Error("No staff found.")

  const services = await db.service.findMany({ where: { workspaceId: workspace.id } })
  
  // Create 5,000 Customers in chunks of 1000
  console.log("Generating 5,000 customers...")
  const customersToCreate = []
  for (let i = 0; i < 5000; i++) {
    customersToCreate.push({
      workspaceId: workspace.id,
      fullName: faker.person.fullName(),
      phone: faker.phone.number({ style: 'national' }),
      email: faker.internet.email(),
      relationshipHealth: faker.helpers.arrayElement(["healthy", "active", "at_risk", "overdue"]),
      totalVisits: faker.number.int({ min: 1, max: 20 }),
      lifetimeValue: faker.number.int({ min: 1000, max: 50000 }),
      status: CustomerStatus.active,
      source: CustomerSource.walk_in,
      isVip: faker.number.int({ min: 1, max: 100 }) > 95,
      createdAt: faker.date.past({ years: 2 }),
    })
  }
  
  // Delete existing massive data to avoid duplication (optional, but good for reset)
  // await db.appointment.deleteMany({ where: { workspaceId: workspace.id }})
  // await db.invoice.deleteMany({ where: { workspaceId: workspace.id }})
  // await db.customer.deleteMany({ where: { workspaceId: workspace.id }})

  for (let i = 0; i < customersToCreate.length; i += 1000) {
    await db.customer.createMany({ data: customersToCreate.slice(i, i + 1000) })
    console.log(`  Inserted ${Math.min(i + 1000, 5000)} customers...`)
  }

  const allCustomers = await db.customer.findMany({ where: { workspaceId: workspace.id }, select: { id: true } })

  // Create 50,000 Appointments in chunks of 5000
  console.log("Generating 50,000 appointments...")
  const appointmentsToCreate = []
  for (let i = 0; i < 50000; i++) {
    const startDate = faker.date.between({ from: new Date(2023, 0, 1), to: new Date(2024, 11, 31) })
    const endDate = new Date(startDate)
    endDate.setHours(startDate.getHours() + 1)
    
    appointmentsToCreate.push({
      workspaceId: workspace.id,
      customerId: faker.helpers.arrayElement(allCustomers).id,
      primaryStaffId: faker.helpers.arrayElement(staff).id,
      startsAt: startDate,
      endsAt: endDate,
      status: faker.helpers.arrayElement([AppointmentStatus.service_complete, AppointmentStatus.checked_out, AppointmentStatus.closed, AppointmentStatus.cancelled, AppointmentStatus.no_show]),
      type: AppointmentType.scheduled,
      estimatedDurationMinutes: 60,
      createdBy: faker.helpers.arrayElement(staff).id,
      createdAt: new Date(startDate.getTime() - 86400000), // Booked 1 day before
    })
  }

  for (let i = 0; i < appointmentsToCreate.length; i += 2000) {
    await db.appointment.createMany({ data: appointmentsToCreate.slice(i, i + 2000) })
    console.log(`  Inserted ${Math.min(i + 2000, 50000)} appointments...`)
  }

  // Generate 30,000 Invoices in chunks
  console.log("Generating 30,000 invoices...")
  const invoicesToCreate = []
  for (let i = 0; i < 30000; i++) {
    const subtotal = faker.number.int({ min: 500, max: 5000 })
    const tax = subtotal * 0.18
    const total = subtotal + tax
    
    invoicesToCreate.push({
      workspaceId: workspace.id,
      customerId: faker.helpers.arrayElement(allCustomers).id,
      invoiceNumber: `INV-M-${i.toString().padStart(6, '0')}`,
      status: InvoiceStatus.paid,
      subtotal,
      discountAmount: 0,
      discountType: DiscountType.none,
      discountValue: null,
      taxAmount: tax,
      taxRate: 18,
      tipAmount: faker.number.int({ min: 0, max: 200 }),
      totalAmount: total,
      amountPaid: total,
      balanceDue: 0,
      createdAt: faker.date.between({ from: new Date(2023, 0, 1), to: new Date(2024, 11, 31) })
    })
  }

  for (let i = 0; i < invoicesToCreate.length; i += 2000) {
    await db.invoice.createMany({ data: invoicesToCreate.slice(i, i + 2000) })
    console.log(`  Inserted ${Math.min(i + 2000, 30000)} invoices...`)
  }

  console.log("✅ Massive Seed Complete!")
}

seedMassive()
  .catch(e => {
    console.error("❌ Massive seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
