'use client';

import React from 'react';
import { CustomerDossier } from '../../services/workspace-aggregator.service';
import { CurrencyDisplay } from "@/components/ui/currency-display"

export const CommercialWallet: React.FC<{ wallet: CustomerDossier['wallet'] }> = ({ wallet }) => {
  return (
    <div className="bg-white rounded-[24px] p-6 border border-adu-border shadow-sm">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-6">Commercial Wallet</h3>
      
      <div className="space-y-5">
        
        {/* Memberships */}
        <div>
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm font-semibold text-slate-700">Memberships</span>
            <span className="text-sm font-semibold text-emerald-600">{wallet.activeMemberships > 0 ? 'Active' : 'None'}</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className={`h-full ${wallet.activeMemberships > 0 ? 'bg-emerald-500 w-full' : 'bg-transparent w-0'}`}></div>
          </div>
        </div>

        {/* Package Sessions */}
        <div>
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm font-semibold text-slate-700">Prepaid Sessions</span>
            <span className="text-sm font-semibold text-slate-900">{wallet.packageSessionsRemaining} Remaining</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex gap-0.5">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className={`h-full flex-1 ${i <= wallet.packageSessionsRemaining ? 'bg-amber-400' : 'bg-transparent'}`}></div>
            ))}
          </div>
        </div>

        {/* Vouchers */}
        <div>
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm font-semibold text-slate-700">Gift Vouchers</span>
            <span className="text-sm font-mono text-slate-900"><CurrencyDisplay amount={wallet.voucherBalance.toLocaleString()} /></span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className="h-full bg-purple-500" style={{ width: wallet.voucherBalance > 0 ? '40%' : '0%' }}></div>
          </div>
        </div>

        {/* Debt */}
        {wallet.outstandingDebt > 0 && (
          <div className="pt-4 mt-2 border-t border-adu-border">
            <div className="flex justify-between items-end mb-2">
              <span className="text-sm font-semibold text-red-600">Outstanding Debt</span>
              <span className="text-sm font-mono text-red-600"><CurrencyDisplay amount={wallet.outstandingDebt.toLocaleString()} /></span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
