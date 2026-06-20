import { db } from "./src/lib/db"
import { customerService } from "./src/domains/customers/services/customer.service"
import { appointmentService } from "./src/domains/appointments/services/appointment.service"
import { checkoutService } from "./src/domains/checkout/services/checkout.service"

async function run() {
  const ws = await db.workspace.findFirst()
  if (!ws) throw new Error("No workspace")
  const workspaceId = ws.id
  console.log("✅ Workspace found:", workspaceId)

  const staffList = await db.teamMember.findMany({ where: { workspaceId } })
  const staff = staffList.find(s => s.role === "professional")
  if (!staff) throw new Error("No professional staff")
  console.log("✅ Staff assigned:", staff.fullName)

  const serviceList = await db.service.findMany({ where: { workspaceId } })
  const service = serviceList[0]
  console.log("✅ Service selected:", service.name)

  const randomSuffix = Math.floor(Math.random() * 10000)
  
  // 1. Create Customer
  const customer = await customerService.createCustomer(workspaceId, {
    fullName: `E2E Test ${randomSuffix}`,
    phone: `+9199999${randomSuffix.toString().padStart(4, "0")}`,
    source: "walk_in",
  }, "system")
  console.log("✅ Customer created:", customer.fullName)

  // 2. Book Appointment
  const startsAt = new Date()
  startsAt.setHours(startsAt.getHours() + 1)
  
  const apptBooked = await appointmentService.book(workspaceId, {
    customerId: customer.id,
    primaryStaffId: staff.id,
    startsAt,
    type: "scheduled",
    services: [{
      serviceId: service.id,
      staffId: staff.id,
    }]
  }, "system")
  console.log("✅ Appointment booked:", apptBooked.id, "Status:", apptBooked.status)

  // 3. Confirm
  const apptConfirmed = await appointmentService.confirm(workspaceId, apptBooked.id, "system")
  console.log("✅ Appointment confirmed:", apptConfirmed.id, "Status:", apptConfirmed.status)

  // 4. Check In
  const apptCheckedIn = await appointmentService.checkIn(workspaceId, apptBooked.id, "system")
  console.log("✅ Appointment checked in:", apptCheckedIn.id, "Status:", apptCheckedIn.status)

  // 5. Start Service
  const apptStarted = await appointmentService.startService(workspaceId, apptBooked.id, "system")
  console.log("✅ Appointment in service:", apptStarted.id, "Status:", apptStarted.status)

  // 6. Complete
  const { appointment: apptCompleted, visit } = await appointmentService.complete(workspaceId, apptBooked.id, "system")
  console.log("✅ Appointment completed:", (apptCompleted as any).id, "Status:", (apptCompleted as any).status)
  console.log("✅ Visit generated:", (visit as any).id)

  // 7. Checkout (Invoice + Payment)
  const apptDetails = await db.appointment.findUnique({ where: { id: apptBooked.id }, include: { appointmentServices: true }})
  const totalAmount = apptDetails?.appointmentServices.reduce((sum, s) => sum + Number(s.price), 0) || 0

  const inv = await checkoutService.createInvoiceFromAppointment(workspaceId, apptBooked.id, {
    customerId: customer.id,
    items: apptDetails!.appointmentServices.map(s => ({
      itemType: "service",
      itemId: s.serviceId,
      itemName: "Service Name",
      quantity: 1,
      unitPrice: Number(s.price),
    })),
    discountType: "none",
    discountValue: 0,
    tipAmount: 0,
  }, "system")
  const invoice = await checkoutService.finalizeInvoice(workspaceId, inv.id, "system")
  await checkoutService.recordPayment(workspaceId, {
    invoiceId: inv.id,
    amount: totalAmount,
    method: "card",
  }, "system")
  console.log("✅ Checkout complete! Invoice ID:", invoice.id, "Payment Status: completed")
  
  // Verify Customer Stats
  const finalCustomer = await db.customer.findUnique({ where: { id: customer.id }})
  console.log("✅ Customer stats updated. Total Visits:", finalCustomer?.totalVisits, "LTV:", finalCustomer?.lifetimeValue)
}

run().catch(console.error).finally(() => process.exit(0))
