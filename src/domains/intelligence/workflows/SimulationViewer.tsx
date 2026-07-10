"use client"

import React from "react"
import { SimulationPlan } from "./RecoveryAlgorithmService"
import { ArrowRight, UserCheck, Clock, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SimulationViewerProps {
  plan: SimulationPlan | null
}

export function SimulationViewer({ plan }: SimulationViewerProps) {
  
  if (!plan) {
    return (
      <div className="bg-slate-50 p-8 rounded-[24px] border border-slate-200 border-dashed flex flex-col items-center justify-center text-center h-full min-h-[300px]">
        <Clock className="text-slate-300 mb-3" size={32} />
        <h3 className="font-semibold text-slate-700">Awaiting Simulation</h3>
        <p className="text-sm text-slate-500 max-w-sm mt-1">Select a recovery strategy above to preview the explicit impact on the schedule before committing.</p>
      </div>
    )
  }

  const { metrics, actions } = plan

  return (
    <div className="bg-white rounded-[24px] border border-slate-200 overflow-hidden flex flex-col h-full">
      <div className="bg-slate-900 text-white p-4">
        <h3 className="font-semibold">{plan.title} Preview</h3>
        <p className="text-slate-400 text-xs mt-1">guest</p>
      </div>

      <div className="p-5 grid grid-cols-2 gap-4 bg-slate-50 border-b border-slate-100">
        <div className="bg-white p-4 rounded-[20px] border border-slate-200 flex flex-col items-center justify-center text-center">
          <span className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1">Cancelled</span>
          <span className={`text-3xl font-black ${metrics.appointmentsCancelled > 0 ? "text-red-500" : "text-emerald-500"}`}>
            {metrics.appointmentsCancelled}
          </span>
          <span className="text-xs text-slate-500 mt-1 font-medium">Appointments Lost</span>
        </div>
        <div className="bg-white p-4 rounded-[20px] border border-slate-200 flex flex-col items-center justify-center text-center">
          <span className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1">Reassigned</span>
          <span className="text-3xl font-black text-slate-100">{metrics.appointmentsSaved}</span>
          <span className="text-xs text-slate-500 mt-1 font-medium">Appointments Saved</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-4">Action Manifest</h4>
        
        <div className="flex flex-col gap-3">
          {actions.map((action, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-white rounded-[16px] border border-slate-200 shadow-sm">
              
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${action.action === "REASSIGNED" ? "bg-indigo-500" : "bg-red-500"}`} />
                <div>
                  <p className="text-sm font-medium text-slate-900">Appointment {action.appointmentId.slice(-4)}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {action.depositStatus === "TRANSFERRED" ? "Deposit Protected" : "Deposit At Risk"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {action.action === "REASSIGNED" ? (
                  <>
                    <span className="text-sm font-medium text-slate-500 line-through">Stella</span>
                    <ArrowRight size={14} className="text-slate-400" />
                    <span className="text-sm font-bold text-indigo-600 flex items-center gap-1">
                      <UserCheck size={14} /> Nisha
                    </span>
                  </>
                ) : (
                  <span className="text-sm font-bold text-red-600">Moved to Waitlist</span>
                )}
              </div>

            </div>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-slate-200 bg-white">
        <Button className="w-full bg-black hover:bg-slate-800 py-3 rounded-[20px] font-medium flex items-center justify-center gap-2 transition-colors"> <CheckCircle2 size={18} /> Commit plan & Dispatch SMS
        </Button>
      </div>
    </div>
  )
}
