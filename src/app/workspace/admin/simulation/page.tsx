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
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-24">
      <header className="bg-slate-900 text-adu-text px-6 py-12 mb-6  border-b-4 border-red-500">
        <div className="max-w-4xl mx-auto flex justify-between items-end">
          <div>
            <h1 className="text-3xl md:text-4xl font-serif tracking-tight flex items-center gap-3">
              <span className="text-red-500">⚠</span>Today</h1>
            <p className="text-slate-400 mt-2 font-medium tracking-wide text-sm">
              Engine Status: {process.env.NEXT_PUBLIC_SIMULATION_MODE === 'true' ? 'ARMED' : 'DISARMED'}
            </p>
          </div>
          <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs font-semibold rounded border border-red-500/50">
            DANGER ZONE
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-6 space-y-12">
        {message && (
          <div className={`p-4 rounded-[16px] border ${message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
            <p className="text-sm font-semibold">{message.text}</p>
          </div>
        )}

        <section className="bg-adu-neon text-white border-transparent border border-adu-border rounded-[20px] p-8 ">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-6">Engine Controls</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-adu-border rounded-[16px] p-6 flex flex-col items-start bg-slate-50">
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Simulate Salon Day</h3>
              <p className="text-xs text-slate-500 mb-6">Generates 15 random appointments spread across 9 AM - 8 PM using Marvel character profiles. Also generates checkouts and exceptions.</p>
              <Button 
                onClick={handleGenerate}
                disabled={isGenerating || isCleaning}
                className="mt-auto bg-emerald-600 hover:bg-emerald-700 font-semibold rounded  transition-colors disabled:opacity-50"
              >
                {isGenerating ? 'Generating...' : 'Inject Traffic (15 Appts)'}
              </Button>
            </div>

            <div className="border border-red-100 rounded-[16px] p-6 flex flex-col items-start bg-red-50/30">
              <h3 className="text-lg font-semibold text-red-700 mb-2">Nuclear Reset</h3>
              <p className="text-xs text-red-500 mb-6">Executes a cascading delete on all records where `source = 'simulation'`. Leaves all organic data untouched.</p>
              <Button 
                onClick={handleCleanup}
                disabled={isGenerating || isCleaning}
                className="mt-auto bg-red-600 hover:bg-red-700 font-semibold rounded  transition-colors disabled:opacity-50"
              >
                {isCleaning ? 'Nuking...' : 'Nuke Simulated Data'}
              </Button>
            </div>
          </div>
        </section>

        <section className="bg-adu-neon text-white border-transparent border border-adu-border rounded-[20px] p-8 ">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-6">Reality Simulation Edge Cases</h2>
          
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
                className="flex flex-col items-center justify-center p-4 border border-adu-border rounded hover:border-emerald-500 hover:bg-emerald-50 transition-colors disabled:opacity-50 group"
              >
                <span className="text-xs font-semibold text-slate-400 group-hover:text-emerald-500 mb-2">SCENARIO {scenario.id}</span>
                <span className="text-sm text-slate-700 text-center font-medium leading-tight">{scenario.name}</span>
              </Button>
            ))}
          </div>
        </section>

        <section className="bg-slate-900 border border-adu-border rounded-[20px] p-8 text-adu-text ">
           <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-6">Cron Schedule Config</h2>
           <div className="space-y-4 font-mono text-sm">
             <div className="flex justify-between border-b border-adu-border pb-2">
                <span className="text-slate-400">0 8 * * *</span>
                <span className="text-emerald-400">Morning Generation (Baseline)</span>
             </div>
             <div className="flex justify-between border-b border-adu-border pb-2">
                <span className="text-slate-400">0 12 * * *</span>
                <span className="text-emerald-400">Mid-day Rush Injection</span>
             </div>
             <div className="flex justify-between">
                <span className="text-slate-400">0 14 * * *</span>
                <span className="text-emerald-400">Afternoon Chaos</span>
             </div>
           </div>
        </section>
      </main>
    </div>
  );
}
