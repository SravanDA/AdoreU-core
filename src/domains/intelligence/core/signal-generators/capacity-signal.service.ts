import { capacityMetrics } from "@/domains/scheduling/metrics/capacity.metrics";
import { signalManager } from "../signal-manager.service";
import type { BusinessSignal } from "../../types/pipeline.types";

export const capacitySignalService = {
  async generateSignals(workspaceId: string): Promise<BusinessSignal[]> {
    const signals: Omit<BusinessSignal, "id" | "detectedAt">[] = [];
    
    const metrics = await capacityMetrics.getDashboardCapacityRollup(workspaceId);
    
    // Signal: Low Utilization Today
    if (metrics.today.utilizationPercentage < 40) {
      signals.push({
        workspaceId,
        domain: "capacity",
        code: "LOW_UTILIZATION_TODAY",
        severity: "high",
        confidence: 90,
        title: "Critically Low Utilization",
        description: `Today's staff utilization is at ${Math.round(metrics.today.utilizationPercentage)}%.`,
        metrics: { utilizationPercentage: metrics.today.utilizationPercentage }
      });
    }

    // Signal: High Utilization Next 7 Days
    if (metrics.next7Days.utilizationPercentage > 85) {
      signals.push({
        workspaceId,
        domain: "capacity",
        code: "CAPACITY_CONSTRAINED",
        severity: "medium",
        confidence: 85,
        title: "Upcoming Capacity Constraint",
        description: `Next 7 days utilization is at ${Math.round(metrics.next7Days.utilizationPercentage)}%.`,
        metrics: { utilizationPercentage: metrics.next7Days.utilizationPercentage }
      });
    }

    return signalManager.emitSignals(workspaceId, signals);
  }
};
