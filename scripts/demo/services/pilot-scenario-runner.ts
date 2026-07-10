import { formatCurrencyServer } from "@/lib/currency.server"
import { TimelineStreamService } from '@/domains/guest/timeline/services/timeline-stream.service';

export class PilotScenarioRunner {
  
  static async simulateScenario(scenarioId: number) {
    console.log(`[SIMULATOR] Generating Scenario ${scenarioId}...`);

    switch (scenarioId) {
      case 1:
        // Scenario 1: Busy Saturday
        await TimelineStreamService.appendEvent({
          workspaceId: 'ws_puzzles_001',
          type: 'exception.bottleneck',
          entityId: 'biz_01',
          entityType: 'business',
          severity: 'warning',
          title: 'Floor Bottleneck: Busy Saturday',
          description: '6 clients waiting. Wash stations at 100% capacity.',
          metadata: { waitingCount: 6, stationsActive: 4 },
          isRelationshipMoment: false,
        });
        break;

      case 2:
        // Scenario 2: Staff calls in sick
        await TimelineStreamService.appendEvent({
          workspaceId: 'ws_puzzles_001',
          type: 'staff.absence_alert',
          entityId: 'staff_peter_parker',
          entityType: 'staff',
          severity: 'critical',
          title: 'Staff Sick Call: Peter',
          description: 'Peter called in sick. 5 appointments require rescheduling today.',
          metadata: { appointmentsAffected: 5 },
          isRelationshipMoment: false,
        });
        break;

      case 3:
        // Scenario 3: Double booking
        await TimelineStreamService.appendEvent({
          workspaceId: 'ws_puzzles_001',
          type: 'exception.schedule_conflict',
          entityId: 'appt_double_01',
          entityType: 'appointment',
          severity: 'critical',
          title: 'Double Booking Detected',
          description: 'Two VIP clients booked for the same slot with Robin.',
          metadata: { staffId: 'staff_robin' },
          isRelationshipMoment: true,
        });
        break;

      case 4:
        // Scenario 4: Refund dispute
        await TimelineStreamService.appendEvent({
          workspaceId: 'ws_puzzles_001',
          type: 'customer.complaint',
          entityId: 'cust_dispute_01',
          entityType: 'customer',
          severity: 'warning',
          title: 'Refund Dispute',
          description: 'Guest dissatisfied with balayage outcome, demanding full refund.',
          metadata: { amount: 15000 },
          isRelationshipMoment: true,
        });
        break;

      case 5:
        // Scenario 5: VIP complaint
        await TimelineStreamService.appendEvent({
          workspaceId: 'ws_puzzles_001',
          type: 'customer.complaint',
          entityId: 'cust_vip_01',
          entityType: 'customer',
          severity: 'critical',
          title: 'VIP Service Complaint',
          description: 'Emma Chamberlain noted wait time was over 30 mins.',
          metadata: { isVip: true, waitTime: 35 },
          isRelationshipMoment: true,
        });
        break;

      case 6:
        // Scenario 6: Cash mismatch
        await TimelineStreamService.appendEvent({
          workspaceId: 'ws_puzzles_001',
          type: 'exception.till_mismatch',
          entityId: 'register_01',
          entityType: 'business',
          severity: 'critical',
          title: 'Till Mismatch',
          description: 'End of shift reconciliation shows ₹5,000 short.',
          metadata: { shortage: 5000 },
          isRelationshipMoment: false,
        });
        break;

      case 7:
        // Scenario 7: Journey abandonment
        await TimelineStreamService.appendEvent({
          workspaceId: 'ws_puzzles_001',
          type: 'journey.stalled',
          entityId: 'journey_abandon_01',
          entityType: 'journey',
          severity: 'warning',
          title: 'Journey Abandonment Risk',
          description: 'Bridal package client missed consecutive milestone appointments.',
          metadata: { missedAppointments: 2 },
          isRelationshipMoment: true,
        });
        break;

      case 8:
        // Scenario 8: Membership expiry
        await TimelineStreamService.appendEvent({
          workspaceId: 'ws_puzzles_001',
          type: 'customer.membership_expiring',
          entityId: 'cust_mem_01',
          entityType: 'customer',
          severity: 'neutral',
          title: 'Membership Expiring',
          description: 'Luxe Tier membership expires in 7 days.',
          metadata: { daysLeft: 7 },
          isRelationshipMoment: true,
        });
        break;

      case 9:
        // Scenario 9: Network interruption
        await TimelineStreamService.appendEvent({
          workspaceId: 'ws_puzzles_001',
          type: 'exception.system_outage',
          entityId: 'sys_01',
          entityType: 'business',
          severity: 'critical',
          title: 'Payment Gateway Offline',
          description: 'Primary payment gateway is down. Switching to manual/cash.',
          metadata: { system: 'payments' },
          isRelationshipMoment: false,
        });
        break;

      case 10:
        // Scenario 10: Manager unavailable
        await TimelineStreamService.appendEvent({
          workspaceId: 'ws_puzzles_001',
          type: 'exception.manager_override',
          entityId: 'checkout_01',
          entityType: 'business',
          severity: 'warning',
          title: 'Manager Override Required',
          description: 'Manual discount of 30% attempted, manager not on floor.',
          metadata: { discountAttempted: 30 },
          isRelationshipMoment: false,
        });
        break;

      default:
        console.log('Unknown scenario ID.');
        break;
    }

    console.log(`[SIMULATOR] Scenario ${scenarioId} Generated.`);
  }
}
