// Setup Event Listeners
import { registerCheckoutEventListeners } from "@/domains/checkout/services/checkout-events.service"
import { setupIntelligenceEvents } from "@/domains/intelligence/services/intelligence-events.service"
import { initOutcomeEvaluator } from "@/domains/business/services/outcome-evaluator.service"

let isRegistered = false
export function initEventListeners() {
  if (isRegistered) return
  registerCheckoutEventListeners()
  // Add others here
  try {
    setupIntelligenceEvents()
  } catch (e) {
    // Ignore if not present
  }
  initOutcomeEvaluator()
  isRegistered = true
}

initEventListeners()
