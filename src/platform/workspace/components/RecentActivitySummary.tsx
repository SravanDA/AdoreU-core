'use client';

import React from 'react';

export const RecentActivitySummary: React.FC = () => {
  return (
    <div className="p-6">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Recent Highlights</h3>
      
      <div className="space-y-4">
        <div className="relative pl-4 border-l-2 border-adu-border">
          <div className="absolute w-2 h-2 bg-slate-300 rounded-full -left-[5px] top-1.5 ring-4 ring-slate-50"></div>
          <p className="text-sm font-medium text-slate-800">Completed Service</p>
          <p className="text-xs text-slate-500 mt-0.5">Balayage Maintenance • 4 weeks ago</p>
        </div>

        <div className="relative pl-4 border-l-2 border-adu-border">
          <div className="absolute w-2 h-2 bg-emerald-400 rounded-full -left-[5px] top-1.5 ring-4 ring-slate-50"></div>
          <p className="text-sm font-medium text-slate-800">Purchased Package</p>
          <p className="text-xs text-slate-500 mt-0.5">10x Blowdry Series • 6 weeks ago</p>
        </div>

        <div className="relative pl-4 border-l-2 border-adu-border">
          <div className="absolute w-2 h-2 bg-blue-400 rounded-full -left-[5px] top-1.5 ring-4 ring-slate-50"></div>
          <p className="text-sm font-medium text-slate-800">Consultation Approved</p>
          <p className="text-xs text-slate-500 mt-0.5">Blonde Transformation • 2 months ago</p>
        </div>
      </div>

      <button className="w-full mt-6 py-2 px-4 bg-adu-neon text-white border-transparent border border-adu-border text-slate-600 text-sm font-medium rounded-[16px] hover:opacity-90 transition-colors !">
        Expand Full Timeline
      </button>
    </div>
  );
};
