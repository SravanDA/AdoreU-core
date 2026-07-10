import { eventBus, EventTypes } from "@/lib/events"
import { ProjectionEngineService } from "@/domains/intelligence/projections/projection-engine.service"
import { GuestReturnEvaluatorService } from "@/domains/intelligence/engines/guest-return-evaluator.service"

export function registerGuestListeners() {
  eventBus.on("customer.created", async (payload: any) => {
    ProjectionEngineService.recalculateCustomer(payload.workspaceId, payload.entityId).catch(console.error)
  })

  eventBus.on("visit.created", async (payload: any) => {
    const customerId = payload.payload?.customerId;
    if (customerId) {
      ProjectionEngineService.recalculateCustomer(payload.workspaceId, customerId).catch(console.error)
      // Evaluate if the guest returned early, late, or on time
      GuestReturnEvaluatorService.evaluate(payload.workspaceId, customerId, new Date()).catch(console.error)
    }
  })
  eventBus.on(EventTypes.GUEST_CHURNED, async (payload: any) => {
    import("@/domains/intelligence/workflows/recovery-engine.service").then(({ RecoveryEngine }) => {
      RecoveryEngine.initiateRecovery(payload.workspaceId, payload.entityId, "Guest Churned").catch(console.error)
    })
  })

  eventBus.on(EventTypes.INVOICE_FINALIZED, async (eventPayload: any) => {
    const { workspaceId, payload } = eventPayload;
    if (payload && payload.customerId) {
      import("@/domains/guest/services/health.service").then(({ healthService }) => {
        healthService.processFinalizedInvoice(workspaceId, payload.customerId, Number(payload.totalAmount || 0))
          .catch(console.error);
      });
    }
  })

  eventBus.on(EventTypes.GUEST_RISK_LEVEL_CHANGED, async (payload: any) => {
    if (payload.payload?.newLevel === 'at_risk') {
      import("@/domains/intelligence/workflows/recovery-engine.service").then(({ RecoveryEngine }) => {
        RecoveryEngine.initiateRecovery(payload.workspaceId, payload.entityId, "Risk Level Changed to At Risk").catch(console.error)
      })
    }
  })
}
