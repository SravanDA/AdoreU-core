'use client';

import React from 'react';

export const RecentActivitySummary: React.FC = () => {
  return (
    <div className="p-6">
      <h3 className="text-xs font-medium text-adu-text-muted uppercase tracking-tight mb-4">Recent Highlights</h3>
      
      <div className="space-y-4">
        <div className="relative pl-4 border-l-2 border-adu-border">
          <div className="absolute w-2 h-2 bg-adu-surface rounded-full -left-[5px] top-1.5 ring-4 ring-adu-border"></div>
          <p className="text-sm font-medium text-adu-text">Completed Service</p>
          <p className="text-xs text-adu-text-muted mt-0.5">Balayage Maintenance • 4 weeks ago</p>
        </div>

        <div className="relative pl-4 border-l-2 border-adu-border">
          <div className="absolute w-2 h-2 bg-adu-success/10 rounded-full -left-[5px] top-1.5 ring-4 ring-adu-border"></div>
          <p className="text-sm font-medium text-adu-text">Purchased Package</p>
          <p className="text-xs text-adu-text-muted mt-0.5">10x Blowdry Series • 6 weeks ago</p>
        </div>

        <div className="relative pl-4 border-l-2 border-adu-border">
          <div className="absolute w-2 h-2 bg-adu-accent/10 rounded-full -left-[5px] top-1.5 ring-4 ring-adu-border"></div>
          <p className="text-sm font-medium text-adu-text">Consultation Approved</p>
          <p className="text-xs text-adu-text-muted mt-0.5">Blonde Transformation • 2 months ago</p>
        </div>
      </div>

      <button className="w-full mt-6 py-2 px-4 bg-adu-neon text-white border-transparent border border-adu-border text-adu-text-secondary text-sm font-medium rounded-[16px] hover:opacity-90 transition-colors !">
        Expand Full Timeline
      </button>
    </div>
  );
};
