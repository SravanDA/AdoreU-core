'use client';

import React from 'react';
import { RelationshipHeader } from './RelationshipHeader';
import { CriticalMemoryBlock } from './CriticalMemoryBlock';
import { RecentActivitySummary } from './RecentActivitySummary';

export const ContextRail: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-adu-surface-hover">
      <RelationshipHeader />
      <CriticalMemoryBlock />
      <RecentActivitySummary />
    </div>
  );
};
