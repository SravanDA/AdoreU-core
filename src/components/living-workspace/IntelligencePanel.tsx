'use client';

import React from 'react';
import { CurrencyDisplay } from "@/components/ui/currency-display"

export interface IntelligenceSignal {
  id: string;
  title: string;
  type: 'opportunity' | 'risk' | 'alert' | 'info';
  description: string;
  source: string; // e.g. 'Lifecycle OS', 'Checkout Fortress'
  valueString?: string; // e.g. '<CurrencyDisplay amount={15000} />'
}

export const IntelligencePanel: React.FC<{ signals: IntelligenceSignal[] }> = ({ signals }) => {
  if (!signals || signals.length === 0) return null;

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Active Intelligence</h3>
      
      {signals.map(signal => {
        let bgStyle = 'bg-slate-50 border-adu-border';
        let textStyle = 'text-slate-900';
        let badgeStyle = 'bg-slate-200 text-slate-700';

        if (signal.type === 'risk') {
          bgStyle = 'bg-red-50 border-red-200';
          textStyle = 'text-red-900';
          badgeStyle = 'bg-red-200 text-red-800';
        } else if (signal.type === 'opportunity') {
          bgStyle = 'bg-amber-50 border-amber-200';
          textStyle = 'text-amber-900';
          badgeStyle = 'bg-amber-200 text-amber-800';
        } else if (signal.type === 'alert') {
          bgStyle = 'bg-purple-50 border-purple-200';
          textStyle = 'text-purple-900';
          badgeStyle = 'bg-purple-200 text-purple-800';
        }

        return (
          <div key={signal.id} className={`p-5 rounded-[20px] border shadow-sm ${bgStyle}`}>
            <div className="flex justify-between items-start mb-3">
              <h4 className={`text-sm font-semibold ${textStyle}`}>{signal.title}</h4>
              <span className={`px-2 py-0.5 text-[10px] font-semibold rounded uppercase tracking-wider ${badgeStyle}`}>
                {signal.type}
              </span>
            </div>
            
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">{signal.description}</p>
            
            <div className="pt-3 border-t border-adu-border/50 flex justify-between items-center">
               <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{signal.source}</span>
               {signal.valueString && (
                 <span className={`text-sm font-semibold ${textStyle}`}>{signal.valueString}</span>
               )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
