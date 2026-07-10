import { revenueMetrics } from "@/domains/revenue/metrics/revenue.metrics";
import { signalManager } from "../signal-manager.service";
import type { BusinessSignal } from "../../types/pipeline.types";

export const revenueSignalService = {
  async generateSignals(workspaceId: string): Promise<BusinessSignal[]> {
    const signals: Omit<BusinessSignal, "id" | "detectedAt">[] = [];
    
    // 1. Get Canonical Metrics
    const metrics = await revenueMetrics.getDashboardRevenueRollup(workspaceId);
    
    // Calculate simple heuristic for signals
    const todayRevenue = metrics.todayInvoices.reduce((sum, inv) => sum + Number(inv.amountPaid || 0), 0);
    const lastMondayRevenue = metrics.lastMondayInvoices.reduce((sum, inv) => sum + Number(inv.amountPaid || 0), 0);
    
    // Signal: Behind Pace
    if (lastMondayRevenue > 0 && todayRevenue < (lastMondayRevenue * 0.5)) {
      signals.push({
        workspaceId,
        domain: "revenue",
        code: "REVENUE_BEHIND_PACE",
        severity: "medium",
        confidence: 80,
        title: "Revenue Behind Pace",
        description: `Today's revenue is significantly behind last Monday's pace.`,
        metrics: { todayRevenue, lastMondayRevenue }
      });
    }

    // Signal: Revenue Spike
    if (lastMondayRevenue > 0 && todayRevenue > (lastMondayRevenue * 1.5)) {
      signals.push({
        workspaceId,
        domain: "revenue",
        code: "REVENUE_SPIKE",
        severity: "info",
        confidence: 90,
        title: "Revenue Spike Detected",
        description: `Today's revenue is pacing 50% higher than last Monday.`,
        metrics: { todayRevenue, lastMondayRevenue }
      });
    }

    return signalManager.emitSignals(workspaceId, signals);
  }
};
