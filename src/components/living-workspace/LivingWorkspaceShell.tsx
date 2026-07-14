'use client';

import React from 'react';

export type WorkspaceMode = 'today' | 'customer' | 'staff' | 'business';

interface LivingWorkspaceShellProps {
  mode: WorkspaceMode;
  header: React.ReactNode;
  leftColumn?: React.ReactNode;
  centerColumn: React.ReactNode; // Required operational command center
  rightColumn?: React.ReactNode; // Usually Timeline OS
}

export const LivingWorkspaceShell: React.FC<LivingWorkspaceShellProps> = ({
  mode,
  header,
  leftColumn,
  centerColumn,
  rightColumn
}) => {
  // Determine grid based on provided columns
  let gridClass = 'grid-cols-1';
  if (leftColumn && rightColumn) {
    gridClass = 'lg:grid-cols-12';
  } else if (leftColumn || rightColumn) {
    gridClass = 'lg:grid-cols-2';
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-24">
      {/* Top Banner (Mode Context) */}
      <div className="bg-slate-900 text-adu-text px-6 py-2 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Universal Framework</span>
        <span className="text-xs font-semibold uppercase tracking-widest">{mode} Mode</span>
      </div>

      <main className="max-w-[1400px] mx-auto px-4 md:px-6 py-8">
        {/* Global Hero Header */}
        <div className="mb-8">
          {header}
        </div>

        {/* Dynamic Grid Layout */}
        <div className={`grid gap-8 ${gridClass}`}>
          {leftColumn && (
            <div className={rightColumn ? 'lg:col-span-3 space-y-6' : 'space-y-6'}>
              {leftColumn}
            </div>
          )}

          <div className={leftColumn && rightColumn ? 'lg:col-span-6 space-y-8' : 'space-y-8'}>
            {centerColumn}
          </div>

          {rightColumn && (
            <div className={leftColumn ? 'lg:col-span-3 space-y-6' : 'space-y-6'}>
              {rightColumn}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
