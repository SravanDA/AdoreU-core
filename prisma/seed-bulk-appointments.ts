import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import dotenv from 'dotenv'

dotenv.config()

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

const db = new PrismaClient({ adapter })

const names = [
  "Emma Watson", "John Doe", "Jane Smith", "Michael Johnson", "Emily Davis",
  "Sarah Wilson", "David Brown", "James Taylor", "Jessica Anderson", "Robert Thomas",
  "William Jackson", "Mary White", "Richard Harris", "Patricia Martin", "Charles Thompson",
  "Linda Garcia", "Christopher Martinez", "Barbara Robinson", "Daniel Clark", "Susan Rodriguez"
]

async function main() {
  console.log("Fetching workspace...")
  const workspace = await db.workspace.findFirst()
  if (!workspace) throw new Error("No workspace found.")

  const staff = await db.teamMember.findMany({ where: { workspaceId: workspace.id } })
  const services = await db.service.findMany({ where: { workspaceId: workspace.id } })

  if (staff.length === 0 || services.length === 0) {
    throw new Error("Not enough staff or services.")
  }

  console.log("Creating customers...")
  const customers = []
  for (let i = 0; i < names.length; i++) {
    const customer = await db.customer.create({
      data: {
        workspaceId: workspace.id,
        fullName: names[i],
        phone: `555-02${String(i).padStart(2, '0')}`,
        email: `customer${i}@example.com`,
      }
    })
    customers.push(customer)
  }

  console.log("Creating appointments...")
  const statuses = ["booked", "confirmed"]
  let apptCount = 0;

  // Next 3 days including today
  for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
    const targetDate = new Date()
    targetDate.setDate(targetDate.getDate() + dayOffset)
    targetDate.setHours(0, 0, 0, 0)

    // ~30 appointments per day
    for (let i = 0; i < 30; i++) {
      const customer = customers[Math.floor(Math.random() * customers.length)]
      const assignedStaff = staff[Math.floor(Math.random() * staff.length)]
      const assignedService = services[Math.floor(Math.random() * services.length)]
      const status = dayOffset === 0 ? statuses[Math.floor(Math.random() * statuses.length)] : "booked"

      const startsAt = new Date(targetDate)
      // Random hour between 9 AM and 6 PM
      const hour = 9 + Math.floor(Math.random() * 9)
      const minute = Math.random() > 0.5 ? 0 : 30
      startsAt.setHours(hour, minute, 0, 0)
      
      const duration = assignedService.durationMinutes || 60
      const endsAt = new Date(startsAt.getTime() + duration * 60000)

      // Very simple concurrency check (not perfect but enough for seeding)
      const overlapping = await db.appointment.findFirst({
        where: {
          primaryStaffId: assignedStaff.id,
          startsAt: { lt: endsAt },
          endsAt: { gt: startsAt }
        }
      })

      if (!overlapping) {
        await db.appointment.create({
          data: {
            workspaceId: workspace.id,
            customerId: customer.id,
            primaryStaffId: assignedStaff.id,
            status: status as any,
            startsAt,
            endsAt,
            estimatedDurationMinutes: duration,
            type: "scheduled",
            createdBy: "system_seeder",
            appointmentServices: {
              create: [{
                workspaceId: workspace.id,
                serviceId: assignedService.id,
                durationMinutes: duration,
                price: assignedService.price || 0,
                sortOrder: 0,
                staff: {
                  create: {
                    staffId: assignedStaff.id
                  }
                }
              }]
            }
          }
        })
        apptCount++
      }
    }
  }

  console.log(`Created ${apptCount} bulk appointments!`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
