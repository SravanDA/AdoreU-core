'use client';

import React, { useState } from 'react';
import { DomainEvent } from '../types';
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"

export const TimelineEventCard: React.FC<{ event: DomainEvent; isThreaded?: boolean }> = ({ event, isThreaded = false }) => {
  const [expanded, setExpanded] = useState(false);

  // Derive visual styles based on severity and type
  let ringColor = 'ring-slate-200';
  let iconBg = 'bg-slate-100';
  let iconText = 'text-slate-500';
  let icon = '•';

  if (event.severity === 'critical') {
    ringColor = 'ring-red-200';
    iconBg = 'bg-red-100';
    iconText = 'text-red-600';
    icon = '⚠';
  } else if (event.severity === 'positive') {
    ringColor = 'ring-emerald-200';
    iconBg = 'bg-emerald-100';
    iconText = 'text-emerald-600';
    icon = '✓';
  }

  // Type specific icons (overrides neutral)
  if (event.type.includes('payment') && event.severity !== 'critical') {
    icon = '₹';
    iconBg = 'bg-amber-100';
    iconText = 'text-amber-700';
  } else if (event.type.includes('consultation')) {
    icon = '💬';
    iconBg = 'bg-blue-100';
    iconText = 'text-blue-700';
  }

  return (
    <div className={`relative flex items-start gap-4 ${isThreaded ? 'ml-8' : ''}`}>
      {/* Connector Line (unless threaded child) */}
      {!isThreaded && <div className="absolute top-8 bottom-[-24px] left-[15px] w-px bg-slate-200 -z-10"></div>}
      
      {/* Thread Connector Line */}
      {isThreaded && <div className="absolute top-4 bottom-[-16px] left-[-24px] w-px border-l-2 border-dashed border-adu-border -z-10"></div>}
      {isThreaded && <div className="absolute top-4 left-[-24px] w-[20px] h-px border-t-2 border-dashed border-adu-border -z-10"></div>}

      {/* The Icon Node */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs z-10 ${iconBg} ${iconText} ring-4 ring-white`}>
        {icon}
      </div>

      {/* Payload Card */}
      <div 
        onClick={() => setExpanded(!expanded)}
        className={`flex-1 rounded-[20px] p-4 border transition-colors cursor-pointer ${
          event.severity === 'critical' ? 'bg-red-50/50 border-red-100 hover:border-red-200' :
          event.isRelationshipMoment ? 'bg-indigo-50/30 border-indigo-100 hover:border-indigo-200 ' :
          'bg-adu-neon text-white border-transparent border-adu-border hover:border-adu-border'
        }`}
      >
        <div className="flex justify-between items-baseline mb-1">
          <div className="flex items-center gap-2">
            <h4 className={`text-sm font-semibold ${event.severity === 'critical' ? 'text-red-900' : 'text-slate-900'}`}>
              {event.title}
            </h4>
            {event.isRelationshipMoment && (
              <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 text-micro font-semibold uppercase rounded">Moment</span>
            )}
          </div>
          <span className="text-micro font-semibold text-slate-400 uppercase tracking-wider">
            {event.timestamp.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
        
        <p className="text-xs text-slate-600 leading-relaxed">{event.description}</p>

        {/* Expandable Metadata Payload */}
        {expanded && Object.keys(event.metadata).length > 0 && (
          <div className="mt-4 pt-3 border-t border-adu-border/50">
            <pre className="text-micro font-mono text-slate-500 bg-slate-100/50 p-2 rounded-[16px] overflow-x-auto">
              {JSON.stringify(event.metadata, null, 2)}
            </pre>
            <div className="mt-3 flex justify-end">
              <Button className="text-micro font-semibold uppercase tracking-widest hover:">
                View Full Details ↗
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
