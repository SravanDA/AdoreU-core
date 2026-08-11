'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button"

export default function SimulationAdminPage() {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  // Hardcoded for demo purposes. In reality, we'd fetch the current user's workspaceId
  const WORKSPACE_ID = 'ws_puzzles_001'; 

  const handleGenerate = async () => {
    setIsGenerating(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/simulation/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspaceId: WORKSPACE_ID, appointmentCount: 15 }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessage({ text: data.message, type: 'success' });
        router.refresh();
      } else {
        setMessage({ text: data.error, type: 'error' });
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Generation failed', type: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCleanup = async () => {
    if (!window.confirm('WARNING: This will nuke all simulated data. Proceed?')) return;
    
    setIsCleaning(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/simulation/cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspaceId: WORKSPACE_ID }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessage({ text: data.message, type: 'success' });
        router.refresh();
      } else {
        setMessage({ text: data.error, type: 'error' });
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Cleanup failed', type: 'error' });
    } finally {
      setIsCleaning(false);
    }
  };

  const handleSimulateScenario = async (scenarioId: number) => {
    setIsGenerating(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/simulation/scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioId }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessage({ text: data.message, type: 'success' });
        router.refresh();
      } else {
        setMessage({ text: data.error, type: 'error' });
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Scenario injection failed', type: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-adu-surface-hover text-adu-text font-sans pb-24">
      <header className="bg-adu-background text-adu-text px-6 py-12 mb-6  border-b-4 border-adu-critical">
        <div className="max-w-4xl mx-auto flex justify-between items-end">
          <div>
            <h1 className="text-xl tracking-tight md:text-xl tracking-tight font-serif tracking-tight flex items-center gap-3">
              <span className="text-adu-critical">⚠</span>Today</h1>
            <p className="text-adu-text-muted mt-2 font-medium tracking-tight text-sm">
              Engine Status: {process.env.NEXT_PUBLIC_SIMULATION_MODE === 'true' ? 'ARMED' : 'DISARMED'}
            </p>
          </div>
          <span className="px-3 py-1 bg-adu-critical/20 text-adu-critical/70 text-xs font-medium rounded border border-adu-critical/50">
            DANGER ZONE
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-6 space-y-12">
        {message && (
          <div className={`p-4 rounded-[16px] border ${message.type === 'success' ? 'bg-adu-success/10 border-adu-success text-adu-success' : 'bg-adu-critical/10 border-adu-critical text-adu-critical'}`}>
            <p className="text-sm font-medium">{message.text}</p>
          </div>
        )}

        <section className="bg-adu-neon text-white border-transparent border border-adu-border rounded-[12px] p-8 ">
          <h2 className="text-sm font-medium text-adu-text-muted uppercase tracking-tight mb-6">Engine Controls</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-adu-border rounded-[16px] p-6 flex flex-col items-start bg-adu-surface-hover">
              <h3 className="text-lg font-medium text-adu-text mb-2">Simulate Salon Day</h3>
              <p className="text-xs text-adu-text-muted mb-6">Generates 15 random appointments spread across 9 AM - 8 PM using Marvel character profiles. Also generates checkouts and exceptions.</p>
              <Button 
                onClick={handleGenerate}
                disabled={isGenerating || isCleaning}
                className="mt-auto bg-adu-success hover:bg-adu-success font-medium rounded  transition-colors disabled:opacity-50"
              >
                {isGenerating ? 'Generating...' : 'Inject Traffic (15 Appts)'}
              </Button>
            </div>

            <div className="border border-adu-critical rounded-[16px] p-6 flex flex-col items-start bg-adu-critical/10/30">
              <h3 className="text-lg font-medium text-adu-critical mb-2">Nuclear Reset</h3>
              <p className="text-xs text-adu-critical mb-6">Executes a cascading delete on all records where `source = 'simulation'`. Leaves all organic data untouched.</p>
              <Button 
                onClick={handleCleanup}
                disabled={isGenerating || isCleaning}
                className="mt-auto bg-adu-critical hover:bg-adu-critical font-medium rounded  transition-colors disabled:opacity-50"
              >
                {isCleaning ? 'Nuking...' : 'Nuke Simulated Data'}
              </Button>
            </div>
          </div>
        </section>

        <section className="bg-adu-neon text-white border-transparent border border-adu-border rounded-[12px] p-8 ">
          <h2 className="text-sm font-medium text-adu-text-muted uppercase tracking-tight mb-6">Reality Simulation Edge Cases</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { id: 1, name: 'Busy Saturday' },
              { id: 2, name: 'Team Member Sick Call' },
              { id: 3, name: 'Double Booking' },
              { id: 4, name: 'Refund Dispute' },
              { id: 5, name: 'VIP Complaint' },
              { id: 6, name: 'Cash Mismatch' },
              { id: 7, name: 'Journey Abandoned' },
              { id: 8, name: 'Membership Expiry' },
              { id: 9, name: 'Network Down' },
              { id: 10, name: 'Manager Absent' },
            ].map(scenario => (
              <Button
                key={scenario.id}
                onClick={() => handleSimulateScenario(scenario.id)}
                disabled={isGenerating || isCleaning}
                className="flex flex-col items-center justify-center p-4 border border-adu-border rounded hover:border-adu-success hover:bg-adu-success/10 transition-colors disabled:opacity-50 group"
              >
                <span className="text-xs font-medium text-adu-text-muted group-hover:text-adu-success mb-2">SCENARIO {scenario.id}</span>
                <span className="text-sm text-adu-text text-center font-medium leading-tight">{scenario.name}</span>
              </Button>
            ))}
          </div>
        </section>

        <section className="bg-adu-background border border-adu-border rounded-[12px] p-8 text-adu-text ">
           <h2 className="text-sm font-medium text-adu-text-muted uppercase tracking-tight mb-6">Cron Schedule Config</h2>
           <div className="space-y-4 font-mono text-sm">
             <div className="flex justify-between border-b border-adu-border pb-2">
                <span className="text-adu-text-muted">0 8 * * *</span>
                <span className="text-adu-success/70">Morning Generation (Baseline)</span>
             </div>
             <div className="flex justify-between border-b border-adu-border pb-2">
                <span className="text-adu-text-muted">0 12 * * *</span>
                <span className="text-adu-success/70">Mid-day Rush Injection</span>
             </div>
             <div className="flex justify-between">
                <span className="text-adu-text-muted">0 14 * * *</span>
                <span className="text-adu-success/70">Afternoon Chaos</span>
             </div>
           </div>
        </section>
      </main>
    </div>
  );
}
