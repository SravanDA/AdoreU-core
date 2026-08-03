// Setup Event Listeners
// Registers all domain event handlers into the in-memory eventBus.
// This file is imported by src/worker.ts to bootstrap the handler map.

import { registerCheckoutEventListeners } from "@/domains/revenue/services/checkout-events.service"
import { setupIntelligenceEvents } from "@/domains/intelligence/core/intelligence-events.service"
import { initOutcomeEvaluator } from "@/domains/intelligence/core/outcome-evaluator.service"
import { registerAllDomainListeners } from "@/lib/events/listeners"
import { registerAssetEventHandlers } from "@/platform/assets/events/asset-event-handlers"
import { logger } from "@/lib/logger"

let isRegistered = false

export function initEventListeners() {
  if (isRegistered) return

  registerCheckoutEventListeners()

  // Register all domain listeners (14 listener files)
  registerAllDomainListeners()

  // Intelligence events — previously swallowed in a silent try/catch.
  // Now logs explicitly: if this fails, intelligence features are disabled and we MUST know.
  try {
    setupIntelligenceEvents()
  } catch (e) {
    // This is NOT ignorable — intelligence event registration failure means
    // APEX signals, decisions, and narration will not fire in the worker.
    logger.error(
      "[EventBus] CRITICAL: setupIntelligenceEvents() failed — intelligence events are DISABLED",
      e
    )
    // We do NOT re-throw: other listeners should still work.
    // But the error is now surfaced to Sentry/log aggregation for alerting.
  }

  initOutcomeEvaluator()
  
  // Register Asset Engine listeners
  registerAssetEventHandlers()
  
  isRegistered = true

  logger.info("[EventBus] Event listeners registered successfully")
}

initEventListeners()
