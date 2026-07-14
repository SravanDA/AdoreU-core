'use client';

import React from 'react';
import { CustomerDossier } from '../../services/workspace-aggregator.service';
import { Button } from "@/components/ui/button"

export const CurrentVisitCommand: React.FC<{ visit: CustomerDossier['currentVisit'] }> = ({ visit }) => {
  if (!visit) {
    return (
      <div className="bg-slate-50 rounded-[24px] p-8 border border-adu-border border-dashed flex flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-2">No Active Visit</p>
        <Button className="bg-slate-900 font-semibold hover:bg-slate-800 transition-colors">
          Book Appointment
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[24px] p-8 border-2 border-adu-border shadow-md">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Current Operations</h3>
          <h2 className="text-2xl font-serif text-slate-900">{visit.serviceName}</h2>
          <p className="text-sm font-medium text-slate-500 mt-1">{visit.time} • with {visit.staffName}</p>
        </div>
        <div className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-[20px] uppercase tracking-wider">
          {visit.status.replace('_', ' ')}
        </div>
      </div>

      {/* State Machine Progress Bar */}
      <div className="relative pt-4">
         <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-slate-100">
           <div style={{ width: visit.status === 'booked' ? '25%' : visit.status === 'checked_in' ? '50%' : visit.status === 'in_service' ? '75%' : '100%' }} className="shadow-none flex flex-col text-center whitespace-nowrap text-adu-text justify-center bg-slate-900 transition-all duration-500"></div>
         </div>
         <div className="flex justify-between text-micro font-semibold text-slate-400 uppercase">
            <span className={visit.status === 'booked' ? 'text-slate-900' : ''}>Booked</span>
            <span className={visit.status === 'checked_in' ? 'text-slate-900' : ''}>Arrived</span>
            <span className={visit.status === 'in_service' ? 'text-slate-900' : ''}>Service</span>
            <span className={visit.status === 'checkout' ? 'text-slate-900' : ''}>Checkout</span>
         </div>
      </div>

      <div className="mt-8 pt-6 border-t border-adu-border flex gap-3">
        {visit.status === 'booked' && <Button className="flex-1 bg-slate-900 font-semibold hover:bg-slate-800">Guest</Button>}
        {visit.status === 'checked_in' && <Button className="flex-1 bg-slate-900 font-semibold hover:bg-slate-800">Start Service</Button>}
        {visit.status === 'in_service' && <Button className="flex-1 bg-slate-900 font-semibold hover:bg-slate-800">Complete & Send to Checkout</Button>}
        {visit.status === 'checkout' && <Button className="flex-1 bg-emerald-600 font-semibold hover:bg-emerald-700">Open Till Checkout</Button>}
        
        <Button className="border border-adu-border font-semibold hover:bg-slate-50 !">Add Exception</Button>
      </div>
    </div>
  );
};
