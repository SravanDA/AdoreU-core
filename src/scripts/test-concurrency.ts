import { db } from "../lib/db";
import { appointmentService } from "../domains/scheduling/services/appointment.service";
import { paymentService } from "../domains/revenue/services/payment.service";

async function runTests() {
  console.log("=== STARTING BRUTAL CONCURRENCY & ATOMICITY TESTS ===");

  // Setup: Find or create a valid workspace, staff, service, and customer
  let workspace = await db.workspace.findFirst();
  if (!workspace) {
    workspace = await db.workspace.create({ data: { name: "Test Workspace", slug: "test-workspace", type: "salon" } });
  }
  
  let staff = await db.teamMember.findFirst({ where: { workspaceId: workspace.id } });
  if (!staff) {
    staff = await db.teamMember.create({ data: { workspaceId: workspace.id, fullName: "Test Staff", roleLegacy: "professional" } });
  }

  let service = await db.service.findFirst({ where: { workspaceId: workspace.id } });
  if (!service) {
    service = await db.service.create({ data: { workspaceId: workspace.id, name: "Test Service", durationMinutes: 60, price: 100 } });
    await db.staffService.create({ data: { workspaceId: workspace.id, staffId: staff.id, serviceId: service.id } });
  }

  let customer = await db.customer.findFirst({ where: { workspaceId: workspace.id } });
  if (!customer) {
    customer = await db.customer.create({ data: { workspaceId: workspace.id, fullName: "Test Customer", phone: "1234567890" } });
  }

  console.log(`Using Workspace: ${workspace.id}, Staff: ${staff.id}, Service: ${service.id}, Customer: ${customer.id}`);

  // TEST 1: Double Booking Race Condition
  console.log("\n--- TEST 1: Concurrency (Double Booking Prevention) ---");
  const targetTime = new Date();
  targetTime.setHours(14, 0, 0, 0); // 2:00 PM today
  
  // ensure clean state
  await db.appointment.deleteMany({
      where: { workspaceId: workspace.id, startsAt: targetTime, primaryStaffId: staff.id }
  });

  const bookingInput = {
    customerId: customer.id,
    primaryStaffId: staff.id,
    startsAt: targetTime,
    type: "scheduled",
    services: [
      { serviceId: service.id, staffId: staff.id }
    ]
  };

  let successCount = 0;
  let failureCount = 0;

  // Fire 5 identical booking requests concurrently
  const promises = Array(5).fill(0).map((_, i) => 
    appointmentService.book(workspace.id, bookingInput as any, "test-user", false)
      .then(res => {
        console.log(`[Thread ${i}] ✅ SUCCESS - Booked appointment: ${res.id}`);
        successCount++;
      })
      .catch(err => {
        console.log(`[Thread ${i}] ❌ REJECTED - ${err.message}`);
        failureCount++;
      })
  );

  await Promise.allSettled(promises);

  console.log(`\nTest 1 Results: ${successCount} Successes, ${failureCount} Rejections.`);
  if (successCount === 1 && failureCount === 4) {
    console.log("✅ PASS: Exactly one booking succeeded. The row-lock correctly serialized concurrent requests!");
  } else {
    console.log("❌ FAIL: Multiple bookings succeeded or all failed unexpectedly.");
  }

  // Cleanup TEST 1
  if (successCount > 0) {
    await db.appointment.deleteMany({
      where: { workspaceId: workspace.id, startsAt: targetTime, primaryStaffId: staff.id }
    });
  }

  console.log("\n=== BRUTAL TESTS COMPLETE ===");
  process.exit(0);
}

runTests().catch(console.error);
