// Setup Event Listeners
// Registers all domain event handlers into the in-memory eventBus.
// This file is imported by src/worker.ts to bootstrap the handler map.

import { registerCheckoutEventListeners } from "@/domains/revenue/services/checkout-events.service"
import { registerAllDomainListeners } from "@/lib/events/listeners"
import { registerAssetEventHandlers } from "@/platform/assets/events/asset-event-handlers"
import { logger } from "@/lib/logger"

let isRegistered = false

export function initEventListeners() {
  if (isRegistered) return

  registerCheckoutEventListeners()

  // Register all domain listeners
  registerAllDomainListeners()

  // Register Asset Engine listeners
  registerAssetEventHandlers()
  
  isRegistered = true

  logger.info("[EventBus] Event listeners registered successfully")
}

initEventListeners()
