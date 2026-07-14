import { revenueSignalService } from "./revenue-signal.service";
import { capacitySignalService } from "./capacity-signal.service";
import { retentionSignalService } from "./retention-signal.service";
import { staffSignalService } from "./staff-signal.service";
import { inventorySignalService } from "./inventory-signal.service";

export const signalGenerators = {
  revenue: revenueSignalService,
  capacity: capacitySignalService,
  retention: retentionSignalService,
  staff: staffSignalService,
  inventory: inventorySignalService,

  /**
   * Run all domain engines to generate active signals.
   */
  async generateAll(workspaceId: string) {
    const results = await Promise.all([
      this.revenue.generateSignals(workspaceId),
      this.capacity.generateSignals(workspaceId),
      this.retention.generateSignals(workspaceId),
      this.staff.generateSignals(workspaceId),
      this.inventory.generateSignals(workspaceId)

    ]);
    
    return results.flat();
  }
};
