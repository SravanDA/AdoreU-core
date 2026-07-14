'use client';

import React from 'react';
import { CustomerDossier } from '../../services/workspace-aggregator.service';

export const JourneyProgressRail: React.FC<{ journey: CustomerDossier['journey'] }> = ({ journey }) => {
  if (!journey) return null;

  return (
    <div className="bg-slate-900 text-adu-text rounded-[24px] p-6 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Active Transformation</h3>
          <h2 className="text-lg font-serif">{journey.name}</h2>
        </div>
        <span className={`px-2 py-1 text-xs font-semibold rounded-[20px] uppercase ${journey.status === 'on_track' ? 'bg-emerald-900/50 text-emerald-400' : 'bg-red-900/50 text-red-400'}`}>
          {journey.status.replace('_', ' ')}
        </span>
      </div>

      <div className="relative flex items-center justify-between w-full mt-8">
        {/* The connecting line */}
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-800 -z-10 transform -translate-y-1/2"></div>
        
        {journey.sessions.map((session, index) => {
          const isCompleted = session.status === 'completed';
          const isCurrent = session.status === 'current';
          
          return (
            <div key={session.id} className="flex flex-col items-center bg-slate-900 px-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 z-10 ${
                isCompleted ? 'bg-emerald-500 border-emerald-500 text-emerald-950' : 
                isCurrent ? 'bg-slate-900 border-amber-400 text-amber-400' : 
                'bg-slate-900 border-adu-border text-slate-700'
              }`}>
                {isCompleted ? '✓' : index + 1}
              </div>
              <div className="mt-3 text-center">
                <p className={`text-micro font-semibold uppercase ${isCurrent ? 'text-amber-400' : 'text-slate-500'}`}>
                  Session {index + 1}
                </p>
                {session.date && <p className="text-micro text-slate-400">{session.date}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
