'use client';

import React from 'react';
import { useWorkspaceMode } from './WorkspaceModeController';

export const RelationshipHeader: React.FC = () => {
  const { currentMode: mode } = useWorkspaceMode();
  
  if (mode !== 'relationship') return null;

  const guest = {
    name: 'Sarah Connor',
    initials: 'SC',
    isVip: true,
    tags: ['Color Client', 'High Value'],
    healthScore: 92
  };

  return (
    <div className="flex flex-col items-center p-6 border-b border-adu-border">
      <div className="relative mb-4">
        <div className="w-24 h-24 rounded-full bg-adu-background flex items-center justify-center text-adu-text text-xl tracking-tight font-light">{guest.initials}</div>
        {guest.isVip && (
          <div className="absolute -bottom-2 -right-2 bg-adu-warning text-adu-text text-xs font-medium px-2 py-1 rounded-[12px] border border-foreground ">
            VIP
          </div>
        )}
      </div>

      <h2 className="text-lg tracking-tight font-medium text-adu-text tracking-tight">{guest.name}</h2>
      
      <div className="flex flex-wrap gap-2 mt-3 justify-center">
        {guest.tags.map(tag => (
          <span key={tag} className="px-2 py-1 bg-adu-surface text-adu-text-secondary text-xs font-medium rounded-[12px]">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-6 w-full flex flex-col items-center">
        <span className="text-xs text-adu-text-muted font-medium uppercase tracking-tight mb-1">Health Score</span>
        <div className="flex items-end gap-1 text-adu-success">
          <span className="text-xl tracking-tight font-medium leading-none">{guest.healthScore}</span>
          <span className="text-sm font-medium mb-1">/100</span>
        </div>
      </div>
    </div>
  );
};
