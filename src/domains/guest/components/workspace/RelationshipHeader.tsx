'use client';

import React from 'react';
import { CustomerDossier } from '../../services/workspace-aggregator.service';
import { CurrencyDisplay } from "@/components/ui/currency-display"

export const RelationshipHeader: React.FC<{ identity: CustomerDossier['identity'], lifecycle: CustomerDossier['lifecycle'] }> = ({ identity, lifecycle }) => {
  // Apple Activity style ring calculation
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (lifecycle.strengthPercentage / 100) * circumference;

  return (
    <div className="bg-white rounded-[24px] p-8 border border-adu-border shadow-sm">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-serif text-slate-900 mb-2 flex items-center gap-3">
            {identity.fullName}
            {identity.isVip && <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-xs font-semibold rounded-[20px] uppercase tracking-wider">VIP</span>}
          </h1>
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest">{lifecycle.state}</p>
        </div>
        
        {/* Relationship Strength Ring */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={radius} stroke="#f1f5f9" strokeWidth="8" fill="none" />
            <circle 
              cx="50" cy="50" r={radius} 
              stroke="#10b981" strokeWidth="8" fill="none" 
              strokeLinecap="round"
              style={{ strokeDasharray: circumference, strokeDashoffset, transition: 'stroke-dashoffset 1s ease-in-out' }} 
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-semibold text-slate-900 leading-none">{lifecycle.strengthPercentage}</span>
            <span className="text-micro font-semibold text-slate-400 uppercase">Health</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-y-6 gap-x-4 border-t border-adu-border pt-6">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Lifetime Value</p>
          <p className="text-lg font-mono text-slate-900"><CurrencyDisplay amount={identity.ltv.toLocaleString()} /></p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Total Visits</p>
          <p className="text-lg font-mono text-slate-900">{identity.visits}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Preferred Team Member</p>
          <p className="text-sm font-semibold text-slate-900">{identity.preferredStaffName}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Member Since</p>
          <p className="text-sm font-semibold text-slate-900">{identity.memberSince.getFullYear()}</p>
        </div>
      </div>
    </div>
  );
};
