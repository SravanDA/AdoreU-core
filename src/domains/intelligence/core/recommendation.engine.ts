import { LLMGatewayService } from "../agents/llm-gateway.service";
import type { BusinessDecision, IntelligenceRecommendation } from "../types/pipeline.types";

export const recommendationEngine = {
  /**
   * Translates Business Decisions into final user-facing Recommendations.
   * Applies the 6-factor weighting model to rank them.
   * Uses Gemini to generate explainable narratives.
   */
  async rankAndNarrate(
    workspaceId: string,
    decisions: BusinessDecision[]
  ): Promise<IntelligenceRecommendation[]> {
    const recommendations: IntelligenceRecommendation[] = [];

    for (const decision of decisions) {
      // 1. Calculate Priority Score (9-Factor Model - Track B)
      // Normalized to 0-100 scale before weighting
      
      const impactScore = Math.min(100, decision.estimatedBusinessImpact / 100);
      
      let urgencyScore = 50;
      if (decision.urgency === "immediate") urgencyScore = 100;
      if (decision.urgency === "soon") urgencyScore = 75;
      
      const effortScore = Math.max(0, 100 - decision.effortMinutes);
      const confidenceScore = decision.confidence; // Memory support is now injected into confidence
      
      // Calculate estimated ROI score (impact per minute)
      const roiEstimate = decision.effortMinutes > 0 ? (decision.estimatedBusinessImpact / decision.effortMinutes) : decision.estimatedBusinessImpact;
      const roiScore = Math.min(100, roiEstimate / 10);
      
      // Default placeholders for un-implemented Phase 3/4 factors
      const seasonalityScore = 50; 
      const trustLevelScore = 50;
      const explicitMemoryScore = 50; // Confidence holds the main memory boost for now
      
      const priorityScore = Math.round(
        (impactScore * 0.20) +
        (decision.goalAlignmentScore * 0.18) +
        (urgencyScore * 0.15) +
        (confidenceScore * 0.12) +
        (explicitMemoryScore * 0.12) +
        (effortScore * 0.08) +
        (seasonalityScore * 0.06) +
        (roiScore * 0.05) +
        (trustLevelScore * 0.04)
      );

      // 2. Generate Narrative via Gemini (LLM Gateway)
      const promptContext = {
        category: decision.category,
        urgency: decision.urgency,
        impact: decision.estimatedBusinessImpact,
        signals: decision.triggeringSignals.map(s => s.description)
      };

      const narrativeResponse = await LLMGatewayService.generateCompletion(workspaceId, "decision_narrative", {
        system: "You are the AdoreU Intelligence Engine. Explain this business decision to the salon owner. Keep it under 3 sentences. Explain why it matters, give context, and a short coaching note. Format as JSON with keys: explanation, educationalContext, coachingNote.",
        user: `Generate narrative for: ${decision.code}`,
        context: promptContext
      });

      // Parse LLM response (fallback if invalid)
      let narrative = {
        explanation: "This action is recommended based on recent operational signals.",
        educationalContext: "Optimizing this metric improves overall business health.",
        coachingNote: "Top salons address these signals immediately."
      };
      
      try {
        if (narrativeResponse.startsWith('{')) {
          const parsed = JSON.parse(narrativeResponse);
          if (parsed.explanation) {
            narrative = parsed;
          }
        }
      } catch (e) {
        console.error("Failed to parse Gemini narrative", e);
      }

      // 3. Assemble Recommendation
      recommendations.push({
        id: `rec_${decision.id}`,
        workspaceId,
        title: this.formatTitle(decision.code),
        priorityScore,
        timeHorizon: "Today",
        explainability: {
          triggeringSignals: decision.triggeringSignals,
          contributingMetrics: {},
          businessImpact: `Estimated ₹${decision.estimatedBusinessImpact} impact`,
          financialImpact: decision.estimatedBusinessImpact,
          confidence: decision.confidence,
          assumptions: ["Based on current pacing"],
          goalAlignment: []
        },
        narrative,
        execution: {
          capabilityDomain: "Action", // Will be mapped properly in L7
          intent: decision.intent,
          payload: decision.payload,
          estimatedRecovery: decision.estimatedBusinessImpact,
          availability: "immediate"
        },
        tracking: {
          decisionRecordId: decision.id
        }
      });
    }

    // Sort descending by priority score
    return recommendations.sort((a, b) => b.priorityScore - a.priorityScore);
  },

  formatTitle(code: string): string {
    return code
      .split("_")
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  }
};
