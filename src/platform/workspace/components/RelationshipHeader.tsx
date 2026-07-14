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
        <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center text-adu-text text-3xl font-light">{guest.initials}</div>
        {guest.isVip && (
          <div className="absolute -bottom-2 -right-2 bg-amber-500 text-adu-text text-xs font-semibold px-2 py-1 rounded-[20px] border-2 border-white shadow-sm">
            VIP
          </div>
        )}
      </div>

      <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">{guest.name}</h2>
      
      <div className="flex flex-wrap gap-2 mt-3 justify-center">
        {guest.tags.map(tag => (
          <span key={tag} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-[20px]">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-6 w-full flex flex-col items-center">
        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Health Score</span>
        <div className="flex items-end gap-1 text-emerald-600">
          <span className="text-3xl font-semibold leading-none">{guest.healthScore}</span>
          <span className="text-sm font-medium mb-1">/100</span>
        </div>
      </div>
    </div>
  );
};
