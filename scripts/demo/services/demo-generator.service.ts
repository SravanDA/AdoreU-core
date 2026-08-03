import { db } from '@/lib/db';
import { getRandomMarvelCharacter } from '../factories/marvel-customer-factory';
import { generateAppointmentTime, getRandomAppointmentState } from '../factories/appointment-simulator';
import { simulateCheckout } from '../factories/checkout-simulator';
import { generateExceptionPayload } from '../factories/exception-simulator';

export class DemoGeneratorService {
  static async seedNewWorkspace(workspaceId: string) {
    if (process.env.SIMULATION_MODE !== 'true') return;

    console.log(`[DemoGenerator] Seeding fresh workspace ${workspaceId}...`);

    // 1. Create Dummy Services
    const services = [
      { id: `svc-1-${Date.now()}`, name: "Signature Haircut", duration: 60, price: 120 },
      { id: `svc-2-${Date.now()}`, name: "Color Revive", duration: 120, price: 250 },
      { id: `svc-3-${Date.now()}`, name: "Spa Manicure", duration: 45, price: 65 }
    ];

    for (const svc of services) {
      await db.service.upsert({
        where: { id: svc.id },
        update: {},
        create: {
          id: svc.id,
          workspaceId,
          name: svc.name,
          durationMinutes: svc.duration,
          price: svc.price,
          isActive: true
        }
      });
    }

    // 2. Create Dummy Staff
    const staff = [
      { id: `staff-1-${Date.now()}`, name: "Alex Mercer", role: "Lead Stylist" },
      { id: `staff-2-${Date.now()}`, name: "Jordan Lee", role: "Colorist" },
      { id: `staff-3-${Date.now()}`, name: "Taylor Swift", role: "Nail Tech" }
    ];

    for (const st of staff) {
      await db.teamMember.upsert({
        where: { id: st.id },
        update: {},
        create: {
          id: st.id,
          workspaceId,
          fullName: st.name,
          roleLegacy: "professional",
          status: "active"
        }
      });
    }

    // 3. Generate a full day of data for today
    await this.generateDay(workspaceId, new Date(), 15);
    console.log(`[DemoGenerator] Workspace ${workspaceId} fully seeded.`);
  }

  static async generateDay(workspaceId: string, targetDate: Date = new Date(), appointmentCount: number = 10) {
    if (process.env.SIMULATION_MODE !== 'true') {
      console.warn('Simulation mode is disabled. Aborting.');
      return;
    }

    console.log(`Starting Demo Generation for ${targetDate.toISOString()} with ${appointmentCount} appointments...`);

    let finalWorkspaceId = workspaceId;
    const workspaceCheck = await db.workspace.findUnique({ where: { id: workspaceId } });
    if (!workspaceCheck) {
      const firstWorkspace = await db.workspace.findFirst();
      if (firstWorkspace) finalWorkspaceId = firstWorkspace.id;
    }

    // Fetch existing staff to assign appointments
    const staffMembers = await db.teamMember.findMany({ where: { workspaceId: finalWorkspaceId } });
    if (staffMembers.length === 0) throw new Error('No staff found in workspace to assign appointments.');

    for (let i = 0; i < appointmentCount; i++) {
      const marvelChar = getRandomMarvelCharacter();
      const staff = staffMembers[Math.floor(Math.random() * staffMembers.length)];

      // 1. Create or Find Customer
      const customer = await db.customer.upsert({
        where: { workspaceId_phone: { workspaceId: finalWorkspaceId, phone: marvelChar.phone } },
        update: { source: 'simulation' },
        create: {
          workspaceId: finalWorkspaceId,
          fullName: marvelChar.fullName,
          phone: marvelChar.phone,
          gender: marvelChar.gender as any,
          isVip: marvelChar.isVip,
          source: 'simulation', // The crucial safety flag
        }
      });

      // 2. Generate Appointment Times
      const { startsAt, endsAt, duration } = generateAppointmentTime(targetDate);
      const state = getRandomAppointmentState();

      // 3. Create Appointment
      const appointment = await db.appointment.create({
        data: {
          workspaceId: finalWorkspaceId,
          customerId: customer.id,
          primaryStaffId: staff.id,
          startsAt,
          endsAt,
          estimatedDurationMinutes: duration,
          status: state as any,
          source: 'simulation',
          createdBy: 'simulation_engine'
        }
      });

      // 4. Simulate State Machine (e.g. if completed -> generate checkout)
      if (state === 'completed') {
        await simulateCheckout(db, finalWorkspaceId, appointment.id, customer.id, staff.id);
      }

      // 5. Generate Random Exception (5% chance)
      const exceptionPayload = generateExceptionPayload(finalWorkspaceId);
      if (exceptionPayload) {
        await db.activeException.create({
          data: exceptionPayload as any
        });
      }
    }

    console.log('Demo Generation Complete.');
  }
}
