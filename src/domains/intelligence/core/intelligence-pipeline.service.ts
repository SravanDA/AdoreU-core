import { db } from "@/lib/db";
import { recommendationEngine } from "./recommendation.engine";
import { decisionEngineService } from "./decision-engine.service";
import { BusinessContextService } from "../scoring/business-context.service";
import { goalProgressTrackerService } from "./goal-progress-tracker.service";
import { memoryReaderService } from "./memory-reader.service";
import type { BusinessSignal, IntelligenceContext, IntelligenceRecommendation, BusinessDecision } from "../types/pipeline.types";
import { startOfDay, endOfDay } from "date-fns";

export const intelligencePipelineService = {
  /**
   * Run the APEX Intelligence Pipeline for a workspace.
   * Flow: Operational Data -> Metrics -> Signals -> Context -> Goals -> Decisions -> Recommendations
   */
  async runPipeline(workspaceId: string): Promise<{
    signals: BusinessSignal[];
    context: IntelligenceContext;
    decisions: BusinessDecision[];
    recommendations: IntelligenceRecommendation[];
  }> {
    
    // 1. Gather all active signals (from all domain engines)
    const activeSignalsRaw = await db.signal.findMany({
      where: {
        workspaceId,
        status: "active"
      }
    });

    const signals: BusinessSignal[] = activeSignalsRaw.map(s => ({
      id: s.id,
      workspaceId: s.workspaceId,
      domain: (s.metadata as any)?.domain || "operations",
      code: s.type,
      severity: s.severity as any,
      confidence: (s.metadata as any)?.confidence || 80,
      title: s.title,
      description: s.description || "",
      metrics: (s.metadata as any)?.metrics || {},
      entityType: s.entityType || undefined,
      entityId: s.entityId || undefined,
      detectedAt: s.createdAt.toISOString(),
      expiresAt: s.expiresAt?.toISOString()
    }));

    // 2. Build Context Layer
    const legacyContext = await BusinessContextService.assemble(workspaceId);

    // 2a. Load workspace for real profile data
    const workspace = await db.workspace.findUnique({
      where: { id: workspaceId },
      select: { type: true, status: true }
    });

    const context: IntelligenceContext = {
      workspaceId,
      revenue: legacyContext.revenue,
      operations: legacyContext.operations,
      team: {
        onDuty: legacyContext.team.onDuty.map(t => ({ id: t.id, name: (t as any).fullName || (t as any).name || "Staff" })),
        utilization: legacyContext.team.utilization
      },
      profile: {
        // Uses workspace type from DB; detailed profile fields will use WorkspaceSetupProfile when implemented
        businessType: ((workspace?.type as string) || "salon") as "salon" | "spa" | "clinic" | "barbershop" | "studio" | "other",
        pricingTier: "mid",        // TODO: read from WorkspaceSetupProfile.pricingTier when populated
        maturityStage: "growing",  // TODO: read from WorkspaceSetupProfile.maturityStage when populated
        monthlyRevenueTarget: 100000, // TODO: read from WorkspaceSetupProfile.monthlyRevenueTarget when populated
        workingDays: [1, 2, 3, 4, 5, 6]
      },
      temporal: {
        isWeekend: [0, 6].includes(new Date().getDay()),
        isHoliday: false,
        season: "normal",
        dayOfWeek: new Date().getDay(),
        hourOfDay: new Date().getHours()
      },
      activeCampaigns: [],
      metadata: { assembledAt: new Date(), staleAfterMs: 300000 }
    };

    // 3. Goals Layer — evaluated against live operational context
    // Update goal progress tracking state before fetching
    await goalProgressTrackerService.computeAll(workspaceId);
    
    const goals = await db.businessGoal.findMany({
      where: { workspaceId },
      orderBy: { priority: "asc" }
    }) as any[];

    // 4. Decision Layer
    let decisions = await decisionEngineService.generateDecisions(workspaceId, signals, context, goals);

    // 4b. Memory Layer — Inject historical business memory into decisions
    const relevantMemories = await memoryReaderService.getRelevantMemories(workspaceId, context, signals);
    
    decisions = await Promise.all(
      decisions.map(async d => await memoryReaderService.augmentDecision(d, relevantMemories))
    );

    // 5. Recommendation Layer
    const recommendations = await recommendationEngine.rankAndNarrate(workspaceId, decisions);

    return {
      signals,
      context,
      decisions,
      recommendations
    };
  }
};

