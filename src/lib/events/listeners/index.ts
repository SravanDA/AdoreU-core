import { registerAiListeners } from "./ai.listeners"
import { registerIntelligenceListeners } from "./intelligence.listeners"
import { registerGuestListeners } from "./guest.listeners"
import { registerAppointmentListeners } from "./appointment.listeners"
import { registerJourneyListeners } from "./journey.listeners"
import { registerMembershipListeners } from "./membership.listeners"
import { registerPackageListeners } from "./package.listeners"
import { registerInventoryListeners } from "./inventory.listeners"
import { registerTeamListeners } from "./team.listeners"
import { registerAuthListeners } from "./auth.listeners"
import { registerInboxListeners } from "./inbox.listeners"
import { registerNotificationListeners } from "./notification.listeners"
import { registerAutomationListeners } from "./automation.listeners"
import { registerSchedulingAuditListeners } from "./scheduling-audit.listeners"
import { registerRevenueListeners } from "./revenue.listeners"
export function registerAllDomainListeners() {
  registerGuestListeners()
  registerAppointmentListeners()
  registerJourneyListeners()
  registerMembershipListeners()
  registerPackageListeners()
  registerInventoryListeners()
  registerTeamListeners()
  registerAuthListeners()
  registerInboxListeners()
  registerNotificationListeners()
  registerAutomationListeners()
  registerIntelligenceListeners()
  registerAiListeners()
  registerSchedulingAuditListeners()
  registerRevenueListeners()
}
