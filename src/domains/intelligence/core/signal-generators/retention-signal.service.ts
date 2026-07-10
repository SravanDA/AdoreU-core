import { retentionMetrics } from "@/domains/customers/metrics/retention.metrics";
import { signalManager } from "../signal-manager.service";
import type { BusinessSignal } from "../../types/pipeline.types";

export const retentionSignalService = {
  async generateSignals(workspaceId: string): Promise<BusinessSignal[]> {
    const signals: Omit<BusinessSignal, "id" | "detectedAt">[] = [];
    
    const metrics = await retentionMetrics.getDashboardRetentionRollup(workspaceId);
    
    // Signal: Low 90-Day Retention
    if (metrics.retentionRate90Days < 30) {
      signals.push({
        workspaceId,
        domain: "retention",
        code: "LOW_90DAY_RETENTION",
        severity: "critical",
        confidence: 95,
        title: "Critical 90-Day Retention",
        description: `Only ${Math.round(metrics.retentionRate90Days)}% of customers have visited in the last 90 days.`,
        metrics: { retentionRate90Days: metrics.retentionRate90Days }
      });
    }

    return signalManager.emitSignals(workspaceId, signals);
  }
};
