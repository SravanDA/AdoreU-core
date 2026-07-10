import { PricingSessionContext } from "./types"

export const policyEngine = {
  /**
   * Stage 7: Evaluate Policies
   * Verifies adjustments against rules like Max Discount, Margin Guardrails, and Stacking.
   */
  async evaluateAdjustments(context: PricingSessionContext, adjustments: any[]): Promise<any[]> {
    const evaluatedAdjustments = []

    for (const adj of adjustments) {
      // Simulated policy evaluation
      // e.g., if discount > 50%, require manager approval
      if (adj.type === "discount" && adj.mode === "percentage" && adj.value > 50) {
        adj.status = "pending_approval"
        adj.reasonNote = "Requires manager approval for >50% discount"
      } else {
        adj.status = "approved"
      }

      evaluatedAdjustments.push(adj)
    }

    return evaluatedAdjustments
  }
}
