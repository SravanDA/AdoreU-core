'use client';

import React from 'react';
import { TimelineProjection } from '../types';
import { TimelineEventCard } from './TimelineEventCard';
import { Button } from "@/components/ui/button"

export const TimelineStream: React.FC<{ projection: TimelineProjection }> = ({ projection }) => {
  return (
    <div className="bg-adu-neon text-white border-transparent rounded-3xl p-6 md:p-8 border border-adu-border  min-h-[600px] font-sans">
      
      {/* Header / Filter Simulation */}
      <div className="flex justify-between items-center mb-8 pb-6 border-b border-adu-border">
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Universal Event Architecture</h3>
          <h2 className="text-lg font-serif text-slate-900 capitalize">{projection.targetType} Narrative</h2>
        </div>
        <div className="flex gap-2">
          <Button className="bg-slate-900 text-micro font-semibold uppercase">All Events</Button> <Button className="bg-slate-100 text-micro font-semibold uppercase hover:bg-slate-200 transition-colors">Moments</Button> <Button className="bg-slate-100 text-micro font-semibold uppercase hover:bg-slate-200 transition-colors">Critical</Button> </div> </div> <div className="space-y-6"> {/* Render Threads First */} {projection.threads.map(thread => ( <div key={thread.id} className="relative pb-6"> <div className="flex items-center gap-4 mb-4"> <div className="px-2 py-1 bg-slate-900 text-micro font-semibold uppercase rounded flex items-center gap-2"> <span>🔗 Thread</span> </div> <span className="text-xs font-semibold ">Sequence</span> </div> <div className="space-y-4"> {thread.events.map(event => ( <TimelineEventCard key={event.id} event={event} isThreaded={true} />
              ))}
            </div>
            
            {/* End of thread line termination */}
            <div className="ml-8 mt-4 w-px h-8 border-l-2 border-dashed border-adu-border"></div>
          </div>
        ))}

        {/* Render Unthreaded Raw Events */}
        <div className="space-y-6 pt-4">
           {projection.events.filter(e => !e.threadId).map(event => (
             <TimelineEventCard key={event.id} event={event} />
           ))}
        </div>
      </div>

    </div>
  );
};
