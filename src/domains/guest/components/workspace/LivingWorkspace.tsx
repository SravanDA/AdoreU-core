'use client';

import React, { useEffect, useState } from 'react';
import { CustomerDossier, WorkspaceAggregatorService } from '../../services/workspace-aggregator.service';
import { AIRelationshipSummary } from './AIRelationshipSummary';
import { RelationshipHeader } from './RelationshipHeader';
import { CustomerDNARadar } from './CustomerDNARadar';
import { MemoryWall } from './MemoryWall';
import { CurrentVisitCommand } from './CurrentVisitCommand';
import { JourneyProgressRail } from './JourneyProgressRail';
import { LifecycleSignalCards } from './LifecycleSignalCards';
import { CommercialWallet } from './CommercialWallet';
import { TimelineStream } from './TimelineStream';

interface Props {
  workspaceId: string;
  customerId: string;
}

export const LivingWorkspace: React.FC<Props> = ({ workspaceId, customerId }) => {
  const [dossier, setDossier] = useState<CustomerDossier | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In real implementation, this would be a server action or fetch call
    WorkspaceAggregatorService.getCustomerDossier(workspaceId, customerId)
      .then(setDossier)
      .finally(() => setLoading(false));
  }, [workspaceId, customerId]);

  if (loading || !dossier) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center font-serif text-slate-400">Loading dossier...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-24">
      {/* Top Banner: AI Summary */}
      <div className="bg-slate-900 text-adu-text px-6 py-4 flex items-center justify-center sticky top-0 z-50 shadow-sm">
        <AIRelationshipSummary dossier={dossier} />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Identity & Relationship (30%) */}
          <aside className="lg:col-span-4 space-y-8">
            <RelationshipHeader identity={dossier.identity} lifecycle={dossier.lifecycle} />
            <CustomerDNARadar lifecycle={dossier.lifecycle} />
            <MemoryWall memories={dossier.memories} />
          </aside>

          {/* CENTER COLUMN: Current Operations (40%) */}
          <main className="lg:col-span-5 space-y-8">
            <CurrentVisitCommand visit={dossier.currentVisit} />
            <JourneyProgressRail journey={dossier.journey} />
            <LifecycleSignalCards signals={dossier.signals} />
            <CommercialWallet wallet={dossier.wallet} />
          </main>

          {/* RIGHT COLUMN: History (30%) */}
          <aside className="lg:col-span-3 space-y-8">
            <TimelineStream timeline={dossier.timeline} />
          </aside>

        </div>
      </div>
    </div>
  );
};
