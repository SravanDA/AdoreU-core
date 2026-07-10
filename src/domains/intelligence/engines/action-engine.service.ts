import { db } from "@/lib/db";
import { SmartQueryService } from "@/platform/search/services/smart-query.service";
import type { BusinessSignal } from "../types/pipeline.types";

export const actionSignalService = {
  /**
   * Scans the database for actionable states and emits them as BusinessSignals.
   * This service no longer generates recommendations; it only states facts.
   */
  async generateSignalsForWorkspace(workspaceId: string): Promise<BusinessSignal[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 1);

    const signals: BusinessSignal[] = [];

    // Parallel fetch real DB data using SmartQueryService & Prisma
    const [attentionGuests, memberships, allTomorrowAppts] = await Promise.all([
      SmartQueryService.guestsNeedingAttention(workspaceId),
      SmartQueryService.expiringMemberships(workspaceId, 14),
      db.appointment.findMany({
        where: {
          workspaceId,
          startsAt: { gte: tomorrow, lt: dayAfter },
          status: { notIn: ['cancelled', 'no_show'] }
        }
      })
    ]);

    // 1. Capacity Signals
    const capacitySlots = 20; // Heuristic
    const bookedSlots = allTomorrowAppts.length;
    const openSlotsTomorrow = Math.max(0, capacitySlots - bookedSlots);
    
    if (openSlotsTomorrow > 5) {
      signals.push({
        id: `sig_cap_${workspaceId}_${today.getTime()}`,
        workspaceId,
        domain: "capacity",
        code: "HIGH_TOMORROW_AVAILABILITY",
        severity: "medium",
        confidence: 90,
        title: "High Availability Tomorrow",
        description: `There are ${openSlotsTomorrow} unbooked slots for tomorrow.`,
        metrics: { openSlots: openSlotsTomorrow, totalSlots: capacitySlots },
        detectedAt: new Date().toISOString()
      });
    }

    // 2. Retention Signals (Overdue VIPs)
    const overdueVips = attentionGuests.filter((g: any) => g.isVip);
    for (const vip of overdueVips) {
      const daysOverdue = vip.lastVisitDate ? Math.floor((Date.now() - vip.lastVisitDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;
      if (daysOverdue > 30) {
        signals.push({
          id: `sig_vip_${vip.id}_${today.getTime()}`,
          workspaceId,
          domain: "retention",
          code: "VIP_OVERDUE",
          severity: "high",
          confidence: 95,
          title: "VIP Customer Overdue",
          description: `${vip.fullName} has not visited in ${daysOverdue} days.`,
          metrics: { daysOverdue, lifetimeValue: Number(vip.lifetimeValue || 0) },
          entityType: "customer",
          entityId: vip.id,
          detectedAt: new Date().toISOString()
        });
      }
    }

    // 3. Membership Signals
    for (const m of memberships as any[]) {
      const daysUntilExpiry = m.endDate ? Math.floor((m.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;
      signals.push({
        id: `sig_mem_${m.id}_${today.getTime()}`,
        workspaceId,
        domain: "retention",
        code: "MEMBERSHIP_EXPIRING",
        severity: "medium",
        confidence: 100,
        title: "Membership Expiring Soon",
        description: `${m.customer.fullName}'s membership expires in ${daysUntilExpiry} days.`,
        metrics: { daysUntilExpiry, membershipValue: Number(m.Membership.price) },
        entityType: "customer",
        entityId: m.customerId,
        detectedAt: new Date().toISOString()
      });
    }

    // Write signals to DB in background
    for (const sig of signals) {
      db.signal.upsert({
        where: { id: sig.id },
        update: {
          severity: sig.severity as any,
          title: sig.title,
          description: sig.description,
          metadata: { metrics: sig.metrics, confidence: sig.confidence, domain: sig.domain } as any
        },
        create: {
          id: sig.id,
          workspaceId: sig.workspaceId,
          type: sig.code,
          severity: sig.severity as any,
          status: 'active',
          title: sig.title,
          description: sig.description,
          entityType: sig.entityType,
          entityId: sig.entityId,
          metadata: { metrics: sig.metrics, confidence: sig.confidence, domain: sig.domain } as any
        }
      }).catch(e => console.error("Failed to upsert signal", e));
    }

    return signals;
  }
};
