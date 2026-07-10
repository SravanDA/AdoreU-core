import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import dotenv from 'dotenv'

dotenv.config()

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

const db = new PrismaClient({ adapter })

const superheroes = [
  { firstName: "Tony", lastName: "Stark", phone: "555-0101", email: "ironman@avengers.com" },
  { firstName: "Bruce", lastName: "Wayne", phone: "555-0102", email: "batman@wayneenterprises.com" },
  { firstName: "Clark", lastName: "Kent", phone: "555-0103", email: "superman@dailyplanet.com" },
  { firstName: "Diana", lastName: "Prince", phone: "555-0104", email: "wonderwoman@themyscira.gov" },
  { firstName: "Peter", lastName: "Parker", phone: "555-0105", email: "spiderman@dailybugle.com" },
  { firstName: "Natasha", lastName: "Romanoff", phone: "555-0106", email: "blackwidow@shield.gov" },
  { firstName: "Steve", lastName: "Rogers", phone: "555-0107", email: "cap@avengers.com" },
  { firstName: "Barry", lastName: "Allen", phone: "555-0108", email: "flash@starlabs.com" },
  { firstName: "Wanda", lastName: "Maximoff", phone: "555-0109", email: "scarletwitch@avengers.com" },
  { firstName: "Arthur", lastName: "Curry", phone: "555-0110", email: "aquaman@atlantis.gov" }
]

async function main() {
  console.log("Fetching workspace...")
  const workspace = await db.workspace.findFirst()
  if (!workspace) {
    throw new Error("No workspace found. Please run the main seed first.")
  }

  console.log("Fetching staff and services...")
  const staff = await db.teamMember.findMany({ where: { workspaceId: workspace.id } })
  const services = await db.service.findMany({ where: { workspaceId: workspace.id } })

  if (staff.length === 0 || services.length === 0) {
    throw new Error("Not enough staff or services to create appointments.")
  }

  console.log("Creating superhero customers...")
  const customers = []
  for (const hero of superheroes) {
    // Check if exists
    let customer = await db.customer.findFirst({
      where: { workspaceId: workspace.id, phone: hero.phone }
    })
    
    if (!customer) {
      customer = await db.customer.create({
        data: {
          workspaceId: workspace.id,
          fullName: `${hero.firstName} ${hero.lastName}`,
          phone: hero.phone,
          email: hero.email,
          relationshipHealth: "active",
          isVip: true, // Superheroes are VIPs
        }
      })
    }
    customers.push(customer)
  }

  console.log("Creating appointments...")
  const statuses = ["booked", "checked_in", "in_service", "completed"]
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  for (let i = 0; i < customers.length; i++) {
    const customer = customers[i]
    const assignedStaff = staff[i % staff.length]
    const assignedService = services[i % services.length]
    const status = statuses[i % statuses.length]
    
    // Distribute appointments between 9 AM and 5 PM today
    const startsAt = new Date(today)
    startsAt.setHours(9 + (i % 8), (i % 2) * 30, 0, 0) // 9:00, 10:30, 11:00, etc.
    
    const duration = assignedService.durationMinutes || 60
    const endsAt = new Date(startsAt.getTime() + duration * 60000)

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
    console.log(`Created appointment for ${customer.fullName} at ${startsAt.toLocaleTimeString()}`)
  }

  console.log("Superhero seeding complete!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
