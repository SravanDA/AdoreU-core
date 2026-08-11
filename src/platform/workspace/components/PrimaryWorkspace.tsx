'use client';

import React from 'react';
import { WorkspaceMode } from '../types';
import { useWorkspaceMode } from './WorkspaceModeController';

export const ArrivalDashboard: React.FC = () => {
  return (
    <div className="p-8 h-full flex flex-col">
      <header className="mb-8">
        <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight">Arrival</h1>
        <p className="text-adu-text-muted mt-2">Check-in and greet.</p>
      </header>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-adu-neon text-white border-transparent border border-adu-border rounded-[12px] p-6 ">
          <h3 className="text-sm font-medium text-adu-text-muted uppercase tracking-tight mb-2">Up Next</h3>
          <p className="text-base font-medium text-adu-text">Balayage Maintenance</p>
          <p className="text-adu-text-secondary mt-1">with Stella • 2:00 PM</p>
        </div>
        
        <div className="bg-adu-critical/10 border border-adu-critical rounded-[12px] p-6  flex flex-col justify-center">
          <h3 className="text-sm font-medium text-adu-critical uppercase tracking-tight mb-1">Attention Required</h3>
          <p className="text-lg font-medium text-adu-critical">$50 Outstanding Debt</p>
          <button className="mt-3 text-sm font-medium text-adu-critical underline self-start">Settle before service</button> </div> </div> <div className="flex-grow flex flex-col justify-center items-center bg-adu-surface-hover rounded-[12px] border border-dashed border-adu-border"> <button className="px-12 py-4 bg-adu-background rounded-full font-medium text-lg hover:bg-adu-background transition-all  transform hover:scale-105"> Mark as Arrived </button> </div> </div> ); }; export const ConsultationCanvas: React.FC = () => { return ( <div className="p-8 h-full flex flex-col"> <header className="mb-8"> <h1 className="text-xl tracking-tight font-medium tracking-tight">Consultation</h1> <p className=" mt-2">Discovery and alignment.</p> </header> <div className="flex-grow flex flex-col items-center justify-center "> <svg className="w-5 h-5 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-lg font-medium text-adu-text-muted">Consultation Builder Placeholder</p>
        <p className="text-sm text-adu-text-muted mt-2">Reference photos, budget, timelines.</p>
      </div>
    </div>
  );
};

export const ServiceExecutionPanel: React.FC = () => {
  return (
    <div className="p-8 h-full flex flex-col">
      <header className="mb-8">
        <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight">Service</h1>
        <p className="text-adu-text-muted mt-2">Execution and safety.</p>
      </header>

      <div className="bg-adu-background text-adu-text rounded-[12px] p-6  mb-8">
        <h3 className="text-xs font-medium text-adu-text-muted uppercase tracking-tight mb-4">Active Formula</h3>
        <p className="text-lg tracking-tight font-mono">20g 6N + 20g 6.1 + 40g 20vol</p>
        <div className="mt-6 flex gap-4">
          <div className="bg-adu-background rounded-[16px] p-3 flex-1">
            <span className="text-xs text-adu-text-muted block mb-1">Timer</span>
            <span className="text-base font-medium text-adu-success/70">35:00</span>
          </div>
          <div className="bg-adu-background rounded-[16px] p-3 flex-1">
            <span className="text-xs text-adu-text-muted block mb-1">Target End</span>
            <span className="text-base font-medium">3:15 PM</span>
          </div>
        </div>
      </div>
      
      <div className="flex-grow border border-adu-border rounded-[12px] p-6">
         <h3 className="text-sm font-medium text-adu-text mb-4">Journey Progress</h3>
         <div className="w-full bg-adu-surface rounded-full h-3 mb-2">
            <div className="bg-adu-background h-3 rounded-full w-3/5"></div>
         </div>
         <p className="text-xs text-adu-text-muted text-right">Session 3 of 5 completed</p>
      </div>
    </div>
  );
};

export const CheckoutLedger: React.FC = () => {
  return (
    <div className="p-8 h-full flex flex-col">
      <header className="mb-8">
        <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight">Checkout</h1>
        <p className="text-adu-text-muted mt-2">Financial finality and retention.</p>
      </header>
      
      <div className="flex-grow flex flex-col items-center justify-center text-adu-text-muted">
        <svg className="w-5 h-5 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
        <p className="text-lg font-medium text-adu-text-muted">Checkout Fortress Placeholder</p>
        <p className="text-sm text-adu-text-muted mt-2">Ledger, payments, rebook prompts.</p>
      </div>
    </div>
  );
};

export const LifecycleCommandCenter: React.FC = () => {
  return (
    <div className="p-8 h-full flex flex-col">
      <header className="mb-8">
        <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight">Manager Review</h1>
        <p className="text-adu-text-muted mt-2">Risk mitigation and relationship scaling.</p>
      </header>
      
      <div className="grid grid-cols-2 gap-6 mb-8">
         <div className="border border-adu-success bg-adu-success/10 rounded-[12px] p-6">
            <h3 className="text-sm font-medium text-adu-success mb-2">Opportunity Signal</h3>
            <p className="text-adu-success font-medium text-sm">High Referral Value: Recommend Membership</p>
         </div>
         <div className="border border-adu-border bg-adu-neon text-white border-transparent rounded-[12px] p-6">
            <h3 className="text-sm font-medium text-adu-text-secondary mb-2">Behavior Signal</h3>
            <p className="text-adu-text font-medium text-sm">No Upcoming Appointments</p>
         </div>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center text-adu-text-muted border border-adu-border rounded-[12px] bg-adu-surface-hover">
        <p className="text-lg font-medium text-adu-text-muted">Historical Exception Data</p>
      </div>
    </div>
  );
};

export const PrimaryWorkspace: React.FC<{ mode: WorkspaceMode }> = ({ mode }) => {
  const { setMode } = useWorkspaceMode();
  return (
    <div className="h-full w-full bg-adu-neon text-white border-transparent relative">
      {/* Mode Selector for Demo Purposes */}
      <div className="absolute top-4 right-4 flex bg-adu-surface rounded-[16px] p-1 text-xs font-medium z-10  border border-adu-border">
        {(['arrival', 'consultation', 'service', 'checkout', 'manager_review'] as WorkspaceMode[]).map(m => {
          return (
             <button
               key={m}
               onClick={() => setMode(m)}
               className={`px-3 py-1.5 rounded-[12px] capitalize transition-colors ${mode === m ? 'bg-adu-neon text-white border-transparent text-adu-text ' : 'text-adu-text-muted hover:text-adu-text'}`}
             >
               {m.replace('_', ' ')}
             </button>
          )
        })}
      </div>

      <div className="h-full pt-12 lg:pt-0">
         {mode === 'arrival' && <ArrivalDashboard />}
         {mode === 'consultation' && <ConsultationCanvas />}
         {mode === 'service' && <ServiceExecutionPanel />}
         {mode === 'checkout' && <CheckoutLedger />}
         {mode === 'manager_review' && <LifecycleCommandCenter />}
      </div>
    </div>
  );
};
