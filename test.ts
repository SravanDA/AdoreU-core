import { db } from "./src/lib/db"
import { customerService } from "./src/domains/customers/services/customer.service"
import { appointmentService } from "./src/domains/appointments/services/appointment.service"

async function run() {
  const ws = await db.workspace.findFirst()
  if (!ws) throw new Error("No workspace")
  const workspaceId = ws.id
  console.log("Workspace:", workspaceId)

  const staffList = await db.teamMember.findMany({ where: { workspaceId } })
  let staff = staffList.find(s => s.role === "professional")
  if (!staff) {
    throw new Error("No professional staff")
  }

  const serviceList = await db.service.findMany({ where: { workspaceId } })
  const service = serviceList[0]

  console.log("Creating customer...")
  const customer = await customerService.createCustomer(workspaceId, {
    fullName: "Test Creation",
    phone: "+91 9999999999",
    source: "walk_in",
  }, "system")
  console.log("Customer created:", customer.id)

  console.log("Booking appointment...")
  const startsAt = new Date()
  startsAt.setHours(startsAt.getHours() + 1)
  
  try {
    const appt = await appointmentService.book(workspaceId, {
      customerId: customer.id,
      primaryStaffId: staff.id,
      startsAt,
      type: "scheduled",
      services: [{
        serviceId: service.id,
        staffId: staff.id,
      }]
    }, "system")
    console.log("Appointment created:", appt.id, appt.startsAt, "estimatedDuration:", appt.estimatedDurationMinutes)
  } catch(e) {
    console.error("Booking error:", e)
  }

  console.log("Listing appointments for today...")
  const appts = await appointmentService.listAppointments(workspaceId, { date: new Date() })
  console.log("Appts count:", appts.length)
}

run().catch(console.error).finally(() => process.exit(0))
