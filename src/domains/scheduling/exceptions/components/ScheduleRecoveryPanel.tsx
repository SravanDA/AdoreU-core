"use client"

import React, { useState } from "react"
import { CalendarX2, ArrowRightLeft, Users, Check } from "lucide-react"

import { simulateExceptionResolutionAction, commitExceptionResolutionAction } from "../actions/exception.actions"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

export function ScheduleRecoveryPanel({ exceptionId }: { exceptionId: string }) {
  const [isSimulating, setIsSimulating] = useState(false)
  const [simulationComplete, setSimulationComplete] = useState(false)

  const handleSimulate = async () => {
    setIsSimulating(true)
    const result = await simulateExceptionResolutionAction(exceptionId)
    setIsSimulating(false)
    if (result.success) {
      setSimulationComplete(true)
    } else {
      toast.error(result.error)
    }
  }

  const handleCommit = async () => {
    const result = await commitExceptionResolutionAction(exceptionId)
    if (result.success) {
      toast.success("Reassignments Committed")
    } else {
      toast.error(result.error)
    }
  }

  return (
    <div className="bg-adu-neon text-white border-transparent rounded-[12px] p-5 border border-adu-border  flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-adu-accent/10 text-adu-accent rounded-[16px]">
          <CalendarX2 size={20} />
        </div>
        <div>
          <h2 className="font-medium text-adu-text">Schedule Recovery Sandbox</h2>
          <p className="text-sm text-adu-text-muted">Bulk reassign appointments safely.</p>
        </div>
      </div>

      {!simulationComplete ? (
        <div className="bg-adu-surface-hover p-6 rounded-[12px] border border-adu-border flex flex-col items-center justify-center text-center gap-3">
          <Users size={32} className="text-adu-text-muted" />
          <div>
            <p className="font-medium text-adu-text">8 Appointments Affected</p>
            <p className="text-sm text-adu-text-muted max-w-xs mt-1">
              Run the simulation engine to find available capacity and calculate the ripple effect.
            </p>
          </div>
          <Button 
            onClick={handleSimulate}
            disabled={isSimulating}
            className="mt-2 hover:bg-adu-background font-medium transition-colors disabled:opacity-50" > {isSimulating ? "Optimizing Schedule..." : "Resolve Conflicts"} </Button> </div> ) : ( <div className="flex flex-col gap-4"> <div className="flex items-center gap-2"> <div className="flex-1 bg-adu-critical/10 border border-adu-critical p-3 rounded-[12px] flex flex-col items-center"> <span className="text-xs uppercase font-medium tracking-tight text-adu-critical">Original State</span> <span className="text-lg font-medium text-adu-critical mt-1">8 Lost</span> </div> <ArrowRightLeft size={20} className="text-adu-text-muted" />
            <div className="flex-1 bg-adu-success/10 border border-adu-success p-3 rounded-[12px] flex flex-col items-center">
              <span className="text-xs uppercase font-medium tracking-tight text-adu-success">Proposed State</span>
              <span className="text-lg font-medium text-adu-success mt-1">5 Saved</span>
            </div>
          </div>
          
          <div className="text-sm text-adu-text-secondary bg-adu-surface-hover p-3 rounded-[16px] border border-adu-border">
            <ul className="list-disc pl-5 space-y-1">
              <li>3 Appointments shifted to Nisha.</li>
              <li>2 Appointments shifted to Robin.</li>
            </ul>
          </div>

          <Button 
            onClick={handleCommit}
            className="flex items-center justify-center gap-2 bg-adu-accent hover:bg-adu-accent font-medium transition-colors w-full" > <Check size={18} /> Commit Changes & Send SMS
          </Button>
        </div>
      )}
    </div>
  )
}
