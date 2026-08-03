import { isFeatureEnabled } from "@/lib/feature-flags"

export type YieldPricingTier = "PEAK" | "STANDARD" | "SAVER"

export interface YieldPricingResult {
  originalPrice: number
  finalPrice: number
  tier: YieldPricingTier
  modifierName: string
  isActive: boolean
}

const PEAK_MODIFIER = 1.15 // +15%
const SAVER_MODIFIER = 0.85 // -15%

/**
 * Calculates dynamic pricing based on historical demand for specific time slots.
 * Falls back to STANDARD if the feature flag is disabled, ensuring zero disruption
 * to the base platform behavior.
 */
export async function getYieldPricing(
  workspaceId: string,
  basePrice: number,
  slotDate: Date
): Promise<YieldPricingResult> {
  // Graceful fallback to maintain seamless behavior if add-on is not active
  const isEnabled = await isFeatureEnabled(workspaceId, "yield_engine")
  
  if (!isEnabled || basePrice <= 0) {
    return {
      originalPrice: basePrice,
      finalPrice: basePrice,
      tier: "STANDARD",
      modifierName: "Standard Pricing",
      isActive: false
    }
  }

  const day = slotDate.getUTCDay() // 0 = Sunday, 1 = Monday, etc.
  const hour = slotDate.getUTCHours()

  // Heuristics:
  // Saturdays (6) and Sundays (0) between 10am and 4pm (16:00) are PEAK
  if ((day === 0 || day === 6) && hour >= 10 && hour <= 16) {
    return {
      originalPrice: basePrice,
      finalPrice: Math.round(basePrice * PEAK_MODIFIER),
      tier: "PEAK",
      modifierName: "Premium Time",
      isActive: true
    }
  }

  // Tuesdays (2) and Wednesdays (3) between 1pm (13:00) and 4pm (16:00) are SAVER (dead zones)
  if ((day === 2 || day === 3) && hour >= 13 && hour <= 16) {
    return {
      originalPrice: basePrice,
      finalPrice: Math.round(basePrice * SAVER_MODIFIER),
      tier: "SAVER",
      modifierName: "Smart Price",
      isActive: true
    }
  }

  // Standard applies everywhere else
  return {
    originalPrice: basePrice,
    finalPrice: basePrice,
    tier: "STANDARD",
    modifierName: "Standard Pricing",
    isActive: true
  }
}
