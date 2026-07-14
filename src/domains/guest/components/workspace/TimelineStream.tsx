'use client';

import React from 'react';
import { CustomerDossier } from '../../services/workspace-aggregator.service';
import { CurrencyDisplay } from "@/components/ui/currency-display"

export const TimelineStream: React.FC<{ timeline: CustomerDossier['timeline'] }> = ({ timeline }) => {
  return (
    <div className="bg-white rounded-[24px] p-6 border border-adu-border shadow-sm min-h-[600px]">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-6">Chronological History</h3>
      
      <div className="relative pl-4 space-y-8">
        {/* The continuous vertical line */}
        <div className="absolute top-2 bottom-0 left-5 w-px bg-slate-200"></div>

        {timeline.map((event, index) => {
          let icon = '•';
          let bgColor = 'bg-slate-100';
          let textColor = 'text-slate-500';

          switch (event.type) {
            case 'appointment':
              icon = '✂';
              bgColor = 'bg-emerald-100';
              textColor = 'text-emerald-700';
              break;
            case 'memory':
              icon = '🧠';
              bgColor = 'bg-purple-100';
              textColor = 'text-purple-700';
              break;
            case 'consultation':
              icon = '💬';
              bgColor = 'bg-blue-100';
              textColor = 'text-blue-700';
              break;
            case 'payment':
              icon = '₹';
              bgColor = 'bg-amber-100';
              textColor = 'text-amber-700';
              break;
            case 'exception':
              icon = '⚠';
              bgColor = 'bg-red-100';
              textColor = 'text-red-700';
              break;
          }

          return (
            <div key={event.id} className="relative flex items-start gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs z-10 ${bgColor} ${textColor} ring-4 ring-white`}>
                {icon}
              </div>
              <div className="flex-1 pt-1">
                <div className="flex justify-between items-baseline mb-1">
                  <h4 className="text-sm font-semibold text-slate-900">{event.title}</h4>
                  <span className="text-micro font-semibold text-slate-400 uppercase">
                    {event.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{event.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
