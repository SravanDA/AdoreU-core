// AdoreU — Statistical Analyzer
// Track B: Evaluates A/B experiment results for statistical significance

export interface ABTestStats {
  variantA: { exposures: number; conversions: number; rate: number }
  variantB: { exposures: number; conversions: number; rate: number }
  isSignificant: boolean
  confidenceLevel: number
  winner: "A" | "B" | "none"
  lift: number // percentage increase
}

export const statisticalAnalyzer = {
  /**
   * Performs a simple Z-test for two proportions to determine if Variant B
   * is significantly better than Variant A (the Control).
   */
  evaluateABTest(
    exposuresA: number, conversionsA: number,
    exposuresB: number, conversionsB: number,
    significanceThreshold: number = 0.95
  ): ABTestStats {
    const rateA = exposuresA > 0 ? conversionsA / exposuresA : 0
    const rateB = exposuresB > 0 ? conversionsB / exposuresB : 0

    const stats: ABTestStats = {
      variantA: { exposures: exposuresA, conversions: conversionsA, rate: rateA },
      variantB: { exposures: exposuresB, conversions: conversionsB, rate: rateB },
      isSignificant: false,
      confidenceLevel: 0,
      winner: "none",
      lift: 0
    }

    if (exposuresA === 0 || exposuresB === 0) return stats

    stats.lift = rateA > 0 ? ((rateB - rateA) / rateA) * 100 : (rateB > 0 ? 100 : 0)

    // Z-Test for Proportions
    const pPool = (conversionsA + conversionsB) / (exposuresA + exposuresB)
    const se = Math.sqrt(pPool * (1 - pPool) * ((1 / exposuresA) + (1 / exposuresB)))

    if (se === 0) return stats

    const zScore = Math.abs((rateB - rateA) / se)

    // Map Z-score to approximate confidence levels (two-tailed)
    let confidenceLevel = 0
    if (zScore >= 1.645) confidenceLevel = 0.90
    if (zScore >= 1.960) confidenceLevel = 0.95
    if (zScore >= 2.576) confidenceLevel = 0.99

    stats.confidenceLevel = confidenceLevel
    stats.isSignificant = confidenceLevel >= significanceThreshold

    if (stats.isSignificant) {
      stats.winner = rateB > rateA ? "B" : "A"
    }

    return stats
  }
}
