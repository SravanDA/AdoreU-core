'use client';

import { logger } from "@/lib/logger"

import React, { useState } from 'react';
import { AdoreRole } from '../services/experience-mode.controller';

export const RoleSimulatorWidget: React.FC = () => {
  const [activeRole, setActiveRole] = useState<AdoreRole>('owner');
  const [isOpen, setIsOpen] = useState(false);

  const roles: { id: AdoreRole; label: string; icon: string }[] = [
    { id: 'owner', label: 'Owner', icon: '👑' },
    { id: 'manager', label: 'Manager', icon: '📊' },
    { id: 'receptionist', label: 'Receptionist', icon: '🛎️' },
    { id: 'stylist', label: 'Stylist', icon: '✂️' }
  ];

  return (
    <div className="fixed bottom-6 left-6 z-[9999]">
      {isOpen ? (
        <div className="bg-adu-background rounded-[12px] p-4  border border-adu-border w-64 animate-in slide-in-from-bottom-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-medium text-adu-text-muted uppercase tracking-tight">Pilot Simulator</h3>
            <button onClick={() => setIsOpen(false)} className="text-adu-text-muted hover:text-adu-text">✕</button>
          </div>
          <div className="space-y-2">
            {roles.map(role => (
              <button
                key={role.id}
                onClick={() => {
                  setActiveRole(role.id);
                  // In a real implementation, this would update a global context or cookie
                  logger.info(`[SIMULATOR] Switched to ${role.id}`);
                  // alert(`Switched to ${role.label} Mode`);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-[12px] transition-colors ${
                  activeRole === role.id 
                    ? 'bg-adu-success text-adu-text-inverse font-medium ' 
                    : 'bg-adu-background text-adu-text-muted hover:bg-adu-background'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{role.icon}</span>
                  <span className="text-sm">{role.label}</span>
                </div>
                {activeRole === role.id && <span className="text-xs font-medium">ACTIVE</span>}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-adu-text-muted mt-4 text-center">
            Instantly forces Experience Mode re-evaluation across all loaded components.
          </p>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-adu-background text-adu-text rounded-full p-4  border border-adu-border hover:bg-adu-background transition-colors flex items-center gap-2 group"
        >
          <span className="text-base">🎭</span>
          <span className="text-xs font-medium uppercase tracking-tight w-0 overflow-hidden group-hover:w-24 transition-all duration-300 whitespace-nowrap">
            Simulate
          </span>
        </button>
      )}
    </div>
  );
};
