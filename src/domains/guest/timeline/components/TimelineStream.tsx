'use client';

import React from 'react';
import { TimelineProjection } from '../types';
import { TimelineEventCard } from './TimelineEventCard';
import { Button } from "@/components/ui/button"

export const TimelineStream: React.FC<{ projection: TimelineProjection }> = ({ projection }) => {
  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm min-h-[600px] font-sans">
      
      {/* Header / Filter Simulation */}
      <div className="flex justify-between items-center mb-8 pb-6 border-b border-slate-100">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Universal Event Architecture</h3>
          <h2 className="text-lg font-serif text-slate-900 capitalize">{projection.targetType} Narrative</h2>
        </div>
        <div className="flex gap-2">
          <Button className="px-3 py-1.5 bg-slate-900 text-micro font-bold uppercase rounded-[20px]">All Events</Button> <Button className="px-3 py-1.5 bg-slate-100 text-micro font-bold uppercase rounded-[20px] hover:bg-slate-200 transition-colors">Moments</Button> <Button className="px-3 py-1.5 bg-slate-100 text-micro font-bold uppercase rounded-[20px] hover:bg-slate-200 transition-colors">Critical</Button> </div> </div> <div className="space-y-6"> {/* Render Threads First */} {projection.threads.map(thread => ( <div key={thread.id} className="relative pb-6"> <div className="flex items-center gap-4 mb-4"> <div className="px-2 py-1 bg-slate-900 text-micro font-bold uppercase rounded flex items-center gap-2"> <span>🔗 Thread</span> </div> <span className="text-xs font-bold ">Sequence</span> </div> <div className="space-y-4"> {thread.events.map(event => ( <TimelineEventCard key={event.id} event={event} isThreaded={true} />
              ))}
            </div>
            
            {/* End of thread line termination */}
            <div className="ml-8 mt-4 w-px h-8 border-l-2 border-dashed border-slate-200"></div>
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
