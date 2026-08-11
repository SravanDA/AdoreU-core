'use client';

import React from 'react';

export const CriticalMemoryBlock: React.FC = () => {
  return (
    <div className="p-6 border-b border-adu-border">
      <h3 className="text-xs font-medium text-adu-text-muted uppercase tracking-tight mb-4">Critical Intel</h3>
      
      <div className="space-y-3">
        <div className="bg-adu-critical/10 border border-adu-critical rounded-[16px] p-3">
          <div className="flex items-center gap-2 text-adu-critical font-medium text-sm mb-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Allergy Alert
          </div>
          <p className="text-adu-critical text-sm">Severe PPD allergy. Must patch test all new color formulations.</p>
        </div>

        <div className="bg-adu-warning/10 border border-adu-warning rounded-[16px] p-3">
          <div className="flex items-center gap-2 text-adu-warning font-medium text-sm mb-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
            VIP Preference
          </div>
          <p className="text-adu-warning text-sm">Prefers silent appointments. Serve black coffee upon arrival.</p>
        </div>
      </div>
    </div>
  );
};
