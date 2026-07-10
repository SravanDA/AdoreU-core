import { inventoryMetrics } from "@/domains/inventory/metrics/inventory.metrics";
import { signalManager } from "../signal-manager.service";
import type { BusinessSignal } from "../../types/pipeline.types";

export const inventorySignalService = {
  async generateSignals(workspaceId: string): Promise<BusinessSignal[]> {
    const signals: Omit<BusinessSignal, "id" | "detectedAt">[] = [];
    
    const metrics = await inventoryMetrics.getDashboardInventoryRollup(workspaceId);
    
    // Signal: Out of stock
    if (metrics.outOfStockItems > 0) {
      signals.push({
        workspaceId,
        domain: "inventory",
        code: "OUT_OF_STOCK_WARNING",
        severity: "high",
        confidence: 100,
        title: "Items Out of Stock",
        description: `There are ${metrics.outOfStockItems} items currently out of stock.`,
        metrics: { outOfStockItems: metrics.outOfStockItems }
      });
    }

    // Signal: Low stock
    if (metrics.lowStockItems > 0) {
      signals.push({
        workspaceId,
        domain: "inventory",
        code: "LOW_STOCK_WARNING",
        severity: "medium",
        confidence: 100,
        title: "Items Low on Stock",
        description: `There are ${metrics.lowStockItems} items running low on stock.`,
        metrics: { lowStockItems: metrics.lowStockItems }
      });
    }

    return signalManager.emitSignals(workspaceId, signals);
  }
};
