import "dotenv/config"
import { PrismaClient, AppointmentStatus, AppointmentType, InvoiceStatus } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({
  connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
})
const db = new PrismaClient({ adapter })

async function seedToday() {
  console.log("🌱 Seeding today's data...")
  const workspace = await db.workspace.findUnique({ where: { slug: "puzzles-salon" } })
  if (!workspace) throw new Error("Workspace not found")

  const staff = await db.teamMember.findMany({ where: { workspaceId: workspace.id } })
  if (staff.length < 2) throw new Error("Not enough staff")

  const customers = await db.customer.findMany({ where: { workspaceId: workspace.id }, take: 10 })
  if (customers.length < 5) throw new Error("Not enough customers. Run regular seed first or massive seed")

  // Helper to make dates for today
  const todayAt = (hours: number, minutes: number = 0) => {
    const d = new Date()
    d.setHours(hours, minutes, 0, 0)
    return d
  }

  const now = new Date()

  // Clean up any existing signals or appointments for today (optional, but good for resetting)
  // Let's just create new ones so we don't mess up existing data if any

  const appointments = [
    // Completed early morning
    {
      workspaceId: workspace.id,
      customerId: customers[0].id,
      primaryStaffId: staff[0].id,
      startsAt: todayAt(9, 0),
      endsAt: todayAt(10, 0),
      status: AppointmentStatus.closed,
      type: AppointmentType.scheduled,
      estimatedDurationMinutes: 60,
    },
    // In progress right now
    {
      workspaceId: workspace.id,
      customerId: customers[1].id,
      primaryStaffId: staff[1].id,
      startsAt: new Date(now.getTime() - 30 * 60000), // started 30 mins ago
      endsAt: new Date(now.getTime() + 30 * 60000), // ends in 30 mins
      status: AppointmentStatus.in_service,
      type: AppointmentType.scheduled,
      estimatedDurationMinutes: 60,
    },
    // In progress right now
    {
      workspaceId: workspace.id,
      customerId: customers[2].id,
      primaryStaffId: staff[0].id,
      startsAt: new Date(now.getTime() - 15 * 60000),
      endsAt: new Date(now.getTime() + 45 * 60000),
      status: AppointmentStatus.in_service,
      type: AppointmentType.scheduled,
      estimatedDurationMinutes: 60,
    },
    // Waiting
    {
      workspaceId: workspace.id,
      customerId: customers[3].id,
      primaryStaffId: staff[2].id,
      startsAt: new Date(now.getTime() + 5 * 60000),
      endsAt: new Date(now.getTime() + 65 * 60000),
      status: AppointmentStatus.checked_in, // means waiting usually if it's past or near start time
      type: AppointmentType.scheduled,
      estimatedDurationMinutes: 60,
    },
    // Upcoming
    {
      workspaceId: workspace.id,
      customerId: customers[4].id,
      primaryStaffId: staff[3].id,
      startsAt: new Date(now.getTime() + 120 * 60000),
      endsAt: new Date(now.getTime() + 180 * 60000),
      status: AppointmentStatus.booked,
      type: AppointmentType.scheduled,
      estimatedDurationMinutes: 60,
    }
  ]

  const mappedAppointments = appointments.map(appt => ({
    ...appt,
    createdBy: staff[0].id
  }))

  console.log("Inserting appointments...")
  for (const appt of mappedAppointments) {
    const createdAppt = await db.appointment.create({ data: appt })

    // If completed, create an invoice to show revenue
    if (appt.status === AppointmentStatus.closed) {
      await db.invoice.create({
        data: {
          workspaceId: workspace.id,
          customerId: appt.customerId,
          appointmentId: createdAppt.id,
          invoiceNumber: `INV-TDY-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          status: InvoiceStatus.paid,
          subtotal: 3500,
          totalAmount: 4130,
          taxAmount: 630,
          amountPaid: 4130,
          balanceDue: 0,
        }
      })
    }
  }

  // Add one whisper for today if not already existing
  await db.signal.create({
    data: {
      workspaceId: workspace.id,
      type: "pace_alert",
      severity: "info",
      title: "Strong morning pace",
      description: "You're ₹4.1k ahead of typical Friday mornings.",
      status: "active"
    }
  })

  // Add a snoozed action so "Next Move" shows something
  // Wait, NextMove comes from today-orchestrator getMission, which checks CustomersAtRisk, CustomerEntitlement, Appointment.
  // The orchestrator `getMission` checks for unbooked overdue customers.
  // I'll just let getMission fall back or show whatever it finds.

  console.log("✅ Seeded today's data.")
}

seedToday()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
