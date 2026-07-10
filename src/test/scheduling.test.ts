import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { db } from "@/lib/db"
import { appointmentService } from "@/domains/scheduling/services/appointment.service"
import { addMinutes, roundToNearestMinutes } from "date-fns"

describe("Scheduling Engine Integrity", () => {
  let workspaceId: string
  let customerId: string
  let serviceId: string
  let serviceCategoryId: string
  let staffId: string

  beforeAll(async () => {
    // 1. Setup Workspace & Customer
    const workspace = await db.workspace.create({
      data: {
        name: "Test Scheduling Salon",
        slug: `test-scheduling-${Date.now()}`,
        type: "salon",
        status: "active",
      }
    })
    workspaceId = workspace.id

    const customer = await db.customer.create({
      data: {
        workspaceId,
        fullName: "Test Customer",
        phone: "+919876543222",
        status: "active",
      }
    })
    customerId = customer.id

    // 2. Setup a ServiceCategory
    const category = await db.serviceCategory.create({
      data: {
        workspaceId,
        name: "Test Category",
      }
    })
    serviceCategoryId = category.id

    // 3. Setup a Service
    const service = await db.service.create({
      data: {
        workspaceId,
        name: "Haircut",
        categoryId: serviceCategoryId,
        price: 50,
        durationMinutes: 30,
        isActive: true,
      }
    })
    serviceId = service.id

    // 4. Setup a Staff Member
    const staff = await db.teamMember.create({
      data: {
        workspaceId,
        fullName: "Test Stylist",
        email: `stylist-${Date.now()}@test.com`,
        status: "active",
        role: "professional",
      }
    })
    staffId = staff.id

    // 5. Setup Staff Schedule for the target day
    const targetDate = new Date()
    targetDate.setHours(0, 0, 0, 0)
    // Same target date calculation as used in tests (next Monday)
    targetDate.setDate(targetDate.getDate() + ((1 + 7 - targetDate.getDay()) % 7))

    await db.staffSchedule.create({
      data: {
        workspaceId,
        staffId,
        date: targetDate,
        startsAt: "09:00",
        endsAt: "17:00",
        isOff: false
      }
    })
  })

  afterAll(async () => {
    if (workspaceId) {
      await db.staffService.deleteMany({ where: { workspaceId } })
      await db.staffSchedule.deleteMany({ where: { workspaceId } })
      await db.shift.deleteMany({ where: { workspaceId } })
      await db.appointmentServiceStaff.deleteMany({ where: { appointmentService: { appointment: { workspaceId } } } })
      await db.appointmentService.deleteMany({ where: { appointment: { workspaceId } } })
      await db.appointment.deleteMany({ where: { workspaceId } })
      await db.service.deleteMany({ where: { workspaceId } })
      await db.serviceCategory.deleteMany({ where: { workspaceId } })
      await db.customer.deleteMany({ where: { workspaceId } })
      await db.teamMember.deleteMany({ where: { workspaceId } })
      await db.workspace.delete({ where: { id: workspaceId } })
    }
  })

  it("should block booking if staff lacks capability (StaffService)", async () => {
    // Attempt booking at 10:00 AM (which is within working hours)
    const startsAt = new Date()
    startsAt.setHours(10, 0, 0, 0)
    // Make it next Monday to ensure it's not a past time causing issues
    startsAt.setDate(startsAt.getDate() + ((1 + 7 - startsAt.getDay()) % 7))

    await expect(
      appointmentService.book(workspaceId, {
        customerId,
        primaryStaffId: staffId,
        startsAt,
        type: "scheduled",
        services: [{ serviceId, staffId }]
      }, "test-user", false)
    ).rejects.toThrow("Conflict detected: Test Stylist is not capable of performing this service.")
  })

  it("should block booking outside of working hours even if capable", async () => {
    // Add Capability
    await db.staffService.create({
      data: {
        workspaceId,
        staffId,
        serviceId,
      }
    })

    // Attempt booking at 7:00 PM (19:00) -> Outside 9 AM - 5 PM
    const startsAt = new Date()
    startsAt.setHours(19, 0, 0, 0)
    startsAt.setDate(startsAt.getDate() + ((1 + 7 - startsAt.getDay()) % 7))

    await expect(
      appointmentService.book(workspaceId, {
        customerId,
        primaryStaffId: staffId,
        startsAt,
        type: "scheduled",
        services: [{ serviceId, staffId }]
      }, "test-user", false)
    ).rejects.toThrow("Conflict detected: Test Stylist works from 09:00 to 17:00 on this day.")
  })

  it("should successfully book when capable and within working hours", async () => {
    // Attempt booking at 10:00 AM
    const startsAt = new Date()
    startsAt.setHours(10, 0, 0, 0)
    startsAt.setDate(startsAt.getDate() + ((1 + 7 - startsAt.getDay()) % 7))

    const appt = await appointmentService.book(workspaceId, {
      customerId,
      primaryStaffId: staffId,
      startsAt,
      type: "scheduled",
      services: [{ serviceId, staffId }]
    }, "test-user", false)

    expect(appt).toBeDefined()
    expect(appt.status).toBe("booked")
  })

  it("should block overlapping appointments for the same staff", async () => {
    // Attempt booking at 10:15 AM (Overlaps with 10:00 AM - 10:30 AM booking)
    const startsAt = new Date()
    startsAt.setHours(10, 15, 0, 0)
    startsAt.setDate(startsAt.getDate() + ((1 + 7 - startsAt.getDay()) % 7))

    await expect(
      appointmentService.book(workspaceId, {
        customerId,
        primaryStaffId: staffId,
        startsAt,
        type: "scheduled",
        services: [{ serviceId, staffId }]
      }, "test-user", false)
    ).rejects.toThrow("Conflict detected: Test Stylist is already booked")
  })
  
  it("should allow overriding conflicts", async () => {
    // Attempt booking at 10:15 AM (Overlaps with 10:00 AM - 10:30 AM booking) but with override
    const startsAt = new Date()
    startsAt.setHours(10, 15, 0, 0)
    startsAt.setDate(startsAt.getDate() + ((1 + 7 - startsAt.getDay()) % 7))

    const appt = await appointmentService.book(workspaceId, {
      customerId,
      primaryStaffId: staffId,
      startsAt,
      type: "scheduled",
      services: [{ serviceId, staffId }]
    }, "test-user", true) // overrideConflict = true

    expect(appt).toBeDefined()
    expect(appt.status).toBe("booked")
  })
})
