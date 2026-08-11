'use client';

import React, { useState } from 'react';
import { DomainEvent } from '../types';
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"

export const TimelineEventCard: React.FC<{ event: DomainEvent; isThreaded?: boolean }> = ({ event, isThreaded = false }) => {
  const [expanded, setExpanded] = useState(false);

  // Derive visual styles based on severity and type
  let ringColor = 'ring-adu-border';
  let iconBg = 'bg-adu-surface';
  let iconText = 'text-adu-text-muted';
  let icon = '•';

  if (event.severity === 'critical') {
    ringColor = 'ring-adu-border';
    iconBg = 'bg-adu-critical/10';
    iconText = 'text-adu-critical';
    icon = '⚠';
  } else if (event.severity === 'positive') {
    ringColor = 'ring-adu-border';
    iconBg = 'bg-adu-success/10';
    iconText = 'text-adu-success';
    icon = '✓';
  }

  // Type specific icons (overrides neutral)
  if (event.type.includes('payment') && event.severity !== 'critical') {
    icon = '₹';
    iconBg = 'bg-adu-warning/10';
    iconText = 'text-adu-warning';
  } else if (event.type.includes('consultation')) {
    icon = '💬';
    iconBg = 'bg-adu-accent/10';
    iconText = 'text-adu-accent';
  }

  return (
    <div className={`relative flex items-start gap-4 ${isThreaded ? 'ml-8' : ''}`}>
      {/* Connector Line (unless threaded child) */}
      {!isThreaded && <div className="absolute top-8 bottom-[-24px] left-[15px] w-px bg-adu-surface -z-10"></div>}
      
      {/* Thread Connector Line */}
      {isThreaded && <div className="absolute top-4 bottom-[-16px] left-[-24px] w-px border-l-2 border-dashed border-adu-border -z-10"></div>}
      {isThreaded && <div className="absolute top-4 left-[-24px] w-[20px] h-px border-t-2 border-dashed border-adu-border -z-10"></div>}

      {/* The Icon Node */}
      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs z-10 ${iconBg} ${iconText} ring-4 ring-white`}>
        {icon}
      </div>

      {/* Payload Card */}
      <div 
        onClick={() => setExpanded(!expanded)}
        className={`flex-1 rounded-[12px] p-4 border transition-colors cursor-pointer ${
          event.severity === 'critical' ? 'bg-adu-critical/10/50 border-adu-critical hover:border-adu-critical' :
          event.isRelationshipMoment ? 'bg-adu-accent/10/30 border-adu-accent hover:border-adu-accent ' :
          'bg-adu-neon text-white border-transparent border-adu-border hover:border-adu-border'
        }`}
      >
        <div className="flex justify-between items-baseline mb-1">
          <div className="flex items-center gap-2">
            <h4 className={`text-sm font-medium ${event.severity === 'critical' ? 'text-adu-critical' : 'text-adu-text'}`}>
              {event.title}
            </h4>
            {event.isRelationshipMoment && (
              <span className="px-1.5 py-0.5 bg-adu-accent/10 text-adu-accent text-micro font-medium uppercase rounded">Moment</span>
            )}
          </div>
          <span className="text-micro font-medium text-adu-text-muted uppercase tracking-tight">
            {event.timestamp.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
        
        <p className="text-xs text-adu-text-secondary leading-relaxed">{event.description}</p>

        {/* Expandable Metadata Payload */}
        {expanded && Object.keys(event.metadata).length > 0 && (
          <div className="mt-4 pt-3 border-t border-adu-border/50">
            <pre className="text-micro font-mono text-adu-text-muted bg-adu-surface/50 p-2 rounded-[16px] overflow-x-auto">
              {JSON.stringify(event.metadata, null, 2)}
            </pre>
            <div className="mt-3 flex justify-end">
              <Button className="text-micro font-medium uppercase tracking-tight hover:">
                View Full Details ↗
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
