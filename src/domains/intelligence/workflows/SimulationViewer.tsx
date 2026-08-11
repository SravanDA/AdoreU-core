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
      <div className="bg-adu-surface-hover p-8 rounded-[12px] border border-adu-border border-dashed flex flex-col items-center justify-center text-center h-full min-h-[300px]">
        <Clock className="text-adu-text-muted mb-3" size={32} />
        <h3 className="font-medium text-adu-text">Awaiting Simulation</h3>
        <p className="text-sm text-adu-text-muted max-w-sm mt-1">Select a recovery strategy above to preview the explicit impact on the schedule before committing.</p>
      </div>
    )
  }

  const { metrics, actions } = plan

  return (
    <div className="bg-adu-neon text-white border-transparent rounded-[12px] border border-adu-border overflow-hidden flex flex-col h-full">
      <div className="bg-adu-background text-adu-text p-4">
        <h3 className="font-medium">{plan.title} Preview</h3>
        <p className="text-adu-text-muted text-xs mt-1">guest</p>
      </div>

      <div className="p-5 grid grid-cols-2 gap-4 bg-adu-surface-hover border-b border-adu-border">
        <div className="bg-adu-neon text-white border-transparent p-4 rounded-[12px] border border-adu-border flex flex-col items-center justify-center text-center">
          <span className="text-xs uppercase font-medium tracking-tight text-adu-text-muted mb-1">Cancelled</span>
          <span className={`text-xl tracking-tight font-medium ${metrics.appointmentsCancelled > 0 ? "text-adu-critical" : "text-adu-success"}`}>
            {metrics.appointmentsCancelled}
          </span>
          <span className="text-xs text-adu-text-muted mt-1 font-medium">Appointments Lost</span>
        </div>
        <div className="bg-adu-neon text-white border-transparent p-4 rounded-[12px] border border-adu-border flex flex-col items-center justify-center text-center">
          <span className="text-xs uppercase font-medium tracking-tight text-adu-text-muted mb-1">Reassigned</span>
          <span className="text-xl tracking-tight font-medium text-adu-text-muted">{metrics.appointmentsSaved}</span>
          <span className="text-xs text-adu-text-muted mt-1 font-medium">Appointments Saved</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <h4 className="text-xs uppercase font-medium tracking-tight text-adu-text-muted mb-4">Action Manifest</h4>
        
        <div className="flex flex-col gap-3">
          {actions.map((action, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-adu-neon text-white border-transparent rounded-[16px] border border-adu-border ">
              
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${action.action === "REASSIGNED" ? "bg-adu-accent" : "bg-adu-critical"}`} />
                <div>
                  <p className="text-sm font-medium text-adu-text">Appointment {action.appointmentId.slice(-4)}</p>
                  <p className="text-xs text-adu-text-muted mt-0.5">
                    {action.depositStatus === "TRANSFERRED" ? "Deposit Protected" : "Deposit At Risk"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {action.action === "REASSIGNED" ? (
                  <>
                    <span className="text-sm font-medium text-adu-text-muted line-through">Stella</span>
                    <ArrowRight size={14} className="text-adu-text-muted" />
                    <span className="text-sm font-medium text-adu-accent flex items-center gap-1">
                      <UserCheck size={14} /> Nisha
                    </span>
                  </>
                ) : (
                  <span className="text-sm font-medium text-adu-critical">Moved to Waitlist</span>
                )}
              </div>

            </div>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-adu-border bg-adu-neon text-white border-transparent">
        <Button className="w-full hover:bg-adu-background font-medium flex items-center justify-center gap-2 transition-colors"> <CheckCircle2 size={18} /> Commit plan & Dispatch SMS
        </Button>
      </div>
    </div>
  )
}
