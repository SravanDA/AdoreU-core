import { db } from '@/lib/db';

export class DemoCleanupService {
  static async executeNuclearCleanup(workspaceId: string) {
    if (process.env.SIMULATION_MODE !== 'true') {
      throw new Error('Simulation mode is disabled. Cleanup aborted for safety.');
    }

    console.warn(`EXECUTING NUCLEAR CLEANUP FOR WORKSPACE ${workspaceId}...`);

    let finalWorkspaceId = workspaceId;
    const workspaceCheck = await db.workspace.findUnique({ where: { id: workspaceId } });
    if (!workspaceCheck) {
      const firstWorkspace = await db.workspace.findFirst();
      if (firstWorkspace) finalWorkspaceId = firstWorkspace.id;
    }

    await db.activeException.deleteMany({
      where: { workspaceId: finalWorkspaceId, source: 'simulation' }
    });

    await db.payment.deleteMany({
      where: { workspaceId: finalWorkspaceId, source: 'simulation' }
    });

    await db.invoice.deleteMany({
      where: { workspaceId: finalWorkspaceId, source: 'simulation' }
    });

    await db.appointment.deleteMany({
      where: { workspaceId: finalWorkspaceId, source: 'simulation' }
    });

    await db.customer.deleteMany({
      where: { workspaceId: finalWorkspaceId, source: 'simulation' }
    });

    console.log('Nuclear Cleanup Complete. Workspace is pristine.');
  }
}
