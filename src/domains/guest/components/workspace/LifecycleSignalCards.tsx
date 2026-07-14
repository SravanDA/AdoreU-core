'use client';

import React from 'react';
import { CustomerDossier } from '../../services/workspace-aggregator.service';
import { Button } from "@/components/ui/button"

export const LifecycleSignalCards: React.FC<{ signals: CustomerDossier['signals'] }> = ({ signals }) => {
  if (signals.length === 0) return null;

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Lifecycle Intelligence</h3>
      
      {signals.map(signal => {
        const isRisk = signal.type === 'RISK';
        return (
          <div key={signal.id} className={`p-5 rounded-[20px] border ${isRisk ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}>
            <div className="flex justify-between items-start mb-3">
              <h4 className={`text-sm font-semibold ${isRisk ? 'text-red-900' : 'text-amber-900'}`}>{signal.title}</h4>
              <span className={`px-2 py-0.5 text-micro font-semibold rounded uppercase tracking-wider ${isRisk ? 'bg-red-200 text-red-800' : 'bg-amber-200 text-amber-800'}`}>
                {signal.type}
              </span>
            </div>
            
            <div className="space-y-2 mb-4">
              <p className="text-xs text-slate-700"><span className="font-semibold">Why:</span> {signal.why}</p>
              <p className="text-xs text-slate-700"><span className="font-semibold">Impact:</span> {signal.impact}</p>
            </div>
            
            <div className="pt-3 border-t border-adu-border/50 flex justify-between items-center">
               <span className="text-xs font-semibold text-slate-900">Recommended Action:</span>
               <Button className={`px-4 py-1.5 text-xs font-semibold rounded-[16px] ${isRisk ? 'bg-red-600 hover:bg-red-700 text-adu-text' : 'bg-amber-500 hover:bg-amber-600 text-adu-text'}`}>
                 {signal.action}
               </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
