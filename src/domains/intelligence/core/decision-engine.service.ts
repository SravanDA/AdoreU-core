import { db } from "@/lib/db";
import { outcomeEngineService } from "./outcome-engine.service";
import type { BusinessSignal, IntelligenceContext, BusinessGoal, BusinessDecision, DecisionCategory } from "../types/pipeline.types";

/**
 * Builds a deterministic string representing the operational and temporal state
 * of the business at the moment this decision was made.
 */
function buildContextFingerprint(context: IntelligenceContext): string {
  return [
    context.temporal.dayOfWeek,
    context.temporal.hourOfDay > 12 ? "pm" : "am",
    context.temporal.season,
    context.temporal.isWeekend ? "weekend" : "weekday",
    context.operations.capacity.utilizationPercentage > 70 ? "full" : "available",
    context.revenue.today > context.revenue.mtd / 30 ? "ahead_pace" : "behind_pace"
  ].join("_");
}

interface DecisionRule {
  code: string;
  category: DecisionCategory;
  triggerPattern: string[]; // Required signal codes
  contextFilter?: (context: IntelligenceContext) => boolean;
  evaluate: (signals: BusinessSignal[], context: IntelligenceContext, goals: BusinessGoal[]) => {
    urgency: "immediate" | "soon" | "planned" | "opportunistic";
    horizon?: "today" | "this_week" | "this_month" | "this_quarter";
    estimatedBusinessImpact: number;
    effortMinutes: number;
    confidence: number;
    intent: string;
    payload: Record<string, any>;
  };
}

// ─── Rule Catalogue ───────────────────────────────────────────

const rules: DecisionRule[] = [
  {
    code: "RECOVERY_SAME_DAY_AVAILABILITY",
    category: "recovery",
    triggerPattern: ["LOW_UTILIZATION_TODAY", "REVENUE_BEHIND_PACE"],
    contextFilter: (ctx) => ctx.temporal.hourOfDay < 15, // Only if there's enough day left
    evaluate: (signals, context, goals) => {
      // Calculate dynamic impact based on real context metrics
      const unbookedMins = context.operations.capacity.totalMinutes - context.operations.capacity.bookedMinutes;
      // Real yield per minute = MTD revenue / (days elapsed * daily capacity)
      const daysElapsed = Math.max(1, new Date().getDate());
      const dailyCapacityMins = Math.max(1, context.operations.capacity.totalMinutes);
      const avgValuePerMin = context.revenue.mtd / (daysElapsed * dailyCapacityMins);
      const estimatedImpact = unbookedMins * avgValuePerMin;

      return {
        urgency: "immediate",
        estimatedBusinessImpact: estimatedImpact > 0 ? estimatedImpact : 100, // Fallback if metrics are 0
        effortMinutes: 5,
        confidence: 85,
        intent: "LaunchFlashCampaign",
        payload: { target: "same_day", discount: 15 }
      };
    }
  },
  {
    code: "RETENTION_VIP_OUTREACH",
    category: "retention",
    triggerPattern: ["VIP_OVERDUE"],
    evaluate: (signals) => {
      const vipSignals = signals.filter(s => s.code === "VIP_OVERDUE");
      const impact = vipSignals.reduce((sum, s) => sum + Number(s.metrics.lifetimeValue || 0), 0) * 0.1; // 10% of LTV at risk
      
      return {
        urgency: "soon",
        estimatedBusinessImpact: impact,
        effortMinutes: 10,
        confidence: 90,
        intent: "SendConciergeMessage",
        payload: { customerIds: vipSignals.map(s => s.entityId) }
      };
    }
  },
  {
    code: "INVENTORY_EMERGENCY_ORDER",
    category: "operations",
    triggerPattern: ["OUT_OF_STOCK_WARNING"],
    evaluate: (signals) => {
      const oosSignal = signals.find(s => s.code === "OUT_OF_STOCK_WARNING");
      const outOfStockItems = oosSignal?.metrics?.outOfStockItems || 1;
      const estimatedImpact = Number(outOfStockItems) * 150; // Assume ~$150 average lost revenue per out of stock item

      return {
        urgency: "immediate",
        estimatedBusinessImpact: estimatedImpact,
        effortMinutes: 5,
        confidence: 100,
        intent: "CreatePurchaseOrder",
        payload: { autoOrder: true }
      };
    }
  }
];

// ─── Decision Engine ───────────────────────────────────────────

export const decisionEngineService = {
  /**
   * Applies decision rules against active signals to deterministically identify actions.
   * Calculates Goal Alignment and Leverage Score.
   */
  async generateDecisions(
    workspaceId: string,
    signals: BusinessSignal[],
    context: IntelligenceContext,
    goals: BusinessGoal[]
  ): Promise<BusinessDecision[]> {
    
    const decisions: BusinessDecision[] = [];
    const signalCodes = new Set(signals.map(s => s.code));

    for (const rule of rules) {
      // 1. Check Trigger Pattern (has all required signals)
      const isTriggered = rule.triggerPattern.every(code => signalCodes.has(code));
      if (!isTriggered) continue;

      // 2. Check Context Filter
      if (rule.contextFilter && !rule.contextFilter(context)) continue;

      // 3. Evaluate Rule
      const matchedSignals = signals.filter(s => rule.triggerPattern.includes(s.code));
      const evaluation = rule.evaluate(matchedSignals, context, goals);

      // 4. Calculate Dynamic Goal Alignment Score (0-100)
      let goalAlignmentScore = 50; // Baseline
      try {
        // Find if this rule matches a high-priority goal's recommended actions
        const primaryGoal = goals.find(g => g.priority >= 4);
        if (primaryGoal) {
          const outcomeState = await outcomeEngineService.analyzeGoal(workspaceId, primaryGoal.id);
          if (outcomeState.executionPlan.recommendedActions.includes(rule.code)) {
            // Highly aligned with the plan to close the current goal gap
            const urgencyMultiplier = Math.min(2.0, outcomeState.paceDeficit > 0 ? (outcomeState.paceDeficit / Math.max(1, outcomeState.dailyRunRate)) : 0);
            goalAlignmentScore = Math.min(100, 70 + (urgencyMultiplier * 30));
          } else if (
            (rule.category === "revenue" && primaryGoal.metric === "revenue") ||
            (rule.category === "retention" && primaryGoal.metric === "retention_rate")
          ) {
            goalAlignmentScore = 75; // Thematically aligned but not the specific recommended action
          }
        }
      } catch (e) {
        // Fallback if goal analysis fails
        goalAlignmentScore = 50;
      }

      // 5. Calculate Horizon
      let horizon = evaluation.horizon || "today"; // Default to today
      if (!evaluation.horizon) {
        if (evaluation.urgency === "immediate" || rule.category === "recovery") {
          horizon = "today";
        } else if (evaluation.urgency === "soon") {
          horizon = "this_week";
        } else if (goalAlignmentScore > 80) {
          // Highly aligned strategic moves fall into this month
          horizon = "this_month";
        } else {
          horizon = "this_quarter";
        }
      }

      decisions.push({
        id: `dec_${workspaceId}_${rule.code}_${Date.now()}`,
        workspaceId,
        code: rule.code,
        category: rule.category,
        urgency: evaluation.urgency,
        horizon: horizon as any,
        triggeringSignals: matchedSignals,
        estimatedBusinessImpact: evaluation.estimatedBusinessImpact,
        effortMinutes: evaluation.effortMinutes,
        confidence: evaluation.confidence,
        goalAlignmentScore,
        intent: evaluation.intent,
        payload: evaluation.payload,
        contextFingerprint: buildContextFingerprint(context),
        createdAt: new Date().toISOString()
      } as BusinessDecision);
    }

    return decisions;
  }
};
