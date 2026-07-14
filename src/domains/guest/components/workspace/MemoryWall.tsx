'use client';

import React from 'react';
import { CustomerDossier } from '../../services/workspace-aggregator.service';
import { Button } from "@/components/ui/button"

export const MemoryWall: React.FC<{ memories: CustomerDossier['memories'] }> = ({ memories }) => {
  return (
    <div className="bg-white rounded-[24px] p-6 border border-adu-border shadow-sm">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-6">Memory Wall</h3>
      
      <div className="flex flex-wrap gap-2">
        {memories.critical.map(memory => (
          <div key={memory.id} className="bg-red-50 border border-red-100 px-3 py-2 rounded-[16px] text-sm font-medium text-red-900 w-full flex items-start gap-2">
            <span className="text-red-500 mt-0.5">⚠</span>
            <span>{memory.content}</span>
          </div>
        ))}
        
        {memories.contextual.map(memory => (
          <div key={memory.id} className="bg-slate-50 border border-adu-border px-3 py-1.5 rounded-full text-xs font-medium text-slate-600">
            {memory.category === 'hospitality' && '☕ '}
            {memory.category === 'life_event' && '💍 '}
            {memory.category === 'relationship' && '👋 '}
            {memory.content}
          </div>
        ))}
      </div>
      
      <Button className="mt-6 font-semibold uppercase tracking-wider hover:underline w-full text-center">
        + Add Memory
      </Button>
    </div>
  );
};
