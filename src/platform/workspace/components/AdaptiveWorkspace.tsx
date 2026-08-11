'use client';

import React from 'react';
import { WorkspaceModeController, useWorkspaceMode } from './WorkspaceModeController';
import { ContextRail } from './ContextRail';
import { PrimaryWorkspace } from './PrimaryWorkspace';
import { WorkspaceMode } from '../types';

interface AdaptiveWorkspaceProps {
  customerId: string;
  initialMode?: WorkspaceMode;
}

const WorkspaceLayout: React.FC = () => {
  const { currentMode } = useWorkspaceMode();

  return (
    <div className="flex h-screen w-full bg-adu-surface-hover overflow-hidden">
      {/* 
        The layout is fundamentally split into 75% Primary (Left) and 25% Rail (Right).
        On mobile, they stack vertically.
      */}
      <main className="flex-grow flex flex-col lg:flex-row w-full h-full">
        {/* Left Side: Adaptive Operational Canvas (75%) */}
        <section className="w-full lg:w-3/4 h-full border-r border-adu-border bg-adu-neon text-white border-transparent  overflow-y-auto">
          <PrimaryWorkspace mode={currentMode} />
        </section>

        {/* Right Side: Immutable Context Rail (25%) */}
        <aside className="w-full lg:w-1/4 h-full bg-adu-surface-hover overflow-y-auto border-l border-adu-border">
          <ContextRail />
        </aside>
      </main>
    </div>
  );
};

export const AdaptiveWorkspace: React.FC<AdaptiveWorkspaceProps> = ({ customerId, initialMode }) => {
  return (
    <WorkspaceModeController customerId={customerId} initialMode={initialMode}>
      <WorkspaceLayout />
    </WorkspaceModeController>
  );
};
