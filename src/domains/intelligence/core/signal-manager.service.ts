import { db } from "@/lib/db";
import type { BusinessSignal } from "../types/pipeline.types";

export const signalManager = {
  /**
   * Persists a batch of signals with deduplication logic.
   * If a signal with the same code and entityId exists and is active, it updates it (refreshing expiration).
   * Otherwise, it creates a new one.
   */
  async emitSignals(workspaceId: string, signals: Omit<BusinessSignal, "id" | "detectedAt">[]): Promise<BusinessSignal[]> {
    const results: BusinessSignal[] = [];
    const detectedAt = new Date().toISOString();

    for (const sig of signals) {
      // Create a deterministic ID or use a lookup to deduplicate
      const lookupKey = `${workspaceId}_${sig.code}_${sig.entityId || 'workspace'}`;
      
      const existing = await db.signal.findFirst({
        where: {
          workspaceId,
          type: sig.code,
          entityId: sig.entityId,
          status: "active"
        }
      });

      if (existing) {
        // Update existing signal to refresh it
        const updated = await db.signal.update({
          where: { id: existing.id },
          data: {
            severity: sig.severity as any,
            title: sig.title,
            description: sig.description,
            metadata: { metrics: sig.metrics, confidence: sig.confidence, domain: sig.domain } as any,
            expiresAt: sig.expiresAt ? new Date(sig.expiresAt) : null
          }
        });
        
        results.push(this.mapDbToSignal(updated));
      } else {
        // Create new signal
        const created = await db.signal.create({
          data: {
            workspaceId,
            type: sig.code,
            severity: sig.severity as any,
            status: "active",
            title: sig.title,
            description: sig.description,
            entityType: sig.entityType,
            entityId: sig.entityId,
            metadata: { metrics: sig.metrics, confidence: sig.confidence, domain: sig.domain } as any,
            expiresAt: sig.expiresAt ? new Date(sig.expiresAt) : null
          }
        });
        
        results.push(this.mapDbToSignal(created));
      }
    }

    return results;
  },

  mapDbToSignal(dbSignal: any): BusinessSignal {
    return {
      id: dbSignal.id,
      workspaceId: dbSignal.workspaceId,
      domain: dbSignal.metadata?.domain || "operations",
      code: dbSignal.type,
      severity: dbSignal.severity as any,
      confidence: dbSignal.metadata?.confidence || 50,
      title: dbSignal.title,
      description: dbSignal.description || "",
      metrics: dbSignal.metadata?.metrics || {},
      entityType: dbSignal.entityType || undefined,
      entityId: dbSignal.entityId || undefined,
      detectedAt: dbSignal.createdAt.toISOString(),
      expiresAt: dbSignal.expiresAt?.toISOString()
    };
  }
};
