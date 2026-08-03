import { staffMetrics } from "@/domains/team/metrics/staff.metrics";
import { signalManager } from "../signal-manager.service";
import type { BusinessSignal } from "../../types/pipeline.types";
import { knowledgeGraphService } from "../knowledge-graph.service";
import { db } from "@/lib/db";

export const staffSignalService = {
  async generateSignals(workspaceId: string): Promise<BusinessSignal[]> {
    const signals: Omit<BusinessSignal, "id" | "detectedAt">[] = [];
    
    const metrics = await staffMetrics.getDashboardStaffRollup(workspaceId);
    
    // Signal: Staff Shortage Today
    if (metrics.activeStaff > 0 && metrics.staffOnDutyToday < (metrics.activeStaff * 0.25)) {
      signals.push({
        workspaceId,
        domain: "staff",
        code: "STAFF_SHORTAGE_TODAY",
        severity: "medium",
        confidence: 90,
        title: "Staff Shortage Today",
        description: `Only ${metrics.staffOnDutyToday} out of ${metrics.activeStaff} staff are on duty today.`,
        metrics: { onDuty: metrics.staffOnDutyToday, active: metrics.activeStaff }
      });
    }

    // Signal: Graph-Augmented VIP Risk
    // Find staff who are on duty today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const todayAppointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: todayStart, lt: todayEnd }
      },
      select: { primaryStaffId: true },
      distinct: ['primaryStaffId']
    });

    const onDutyStaffIds = todayAppointments.map(a => a.primaryStaffId);
    for (const staffId of onDutyStaffIds) {
      // Find VIP customers served by this staff member (1-hop traversal)
      const staffContext = await knowledgeGraphService.getEntityContext(workspaceId, "staff", staffId);
      const vipCustomers = staffContext.neighbors.filter(n => n.type === "customer" && n.weight > 5.0);
      
      if (vipCustomers.length > 0) {
        signals.push({
          workspaceId,
          domain: "retention",
          code: "VIP_STAFF_CONNECTION",
          severity: "medium",
          confidence: 85,
          title: "VIP Customer Opportunity",
          description: `Staff member has availability and is strongly connected to ${vipCustomers.length} VIP customers in the graph.`,
          metrics: { vipConnections: vipCustomers.length },
          entityType: "staff",
          entityId: staffId
        });
      }
    }

    return signalManager.emitSignals(workspaceId, signals);
  }
};
