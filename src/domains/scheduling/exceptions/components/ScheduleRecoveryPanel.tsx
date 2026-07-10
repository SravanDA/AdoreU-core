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
    <div className="bg-white rounded-[24px] p-5 border border-slate-200 shadow-sm flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-[16px]">
          <CalendarX2 size={20} />
        </div>
        <div>
          <h2 className="font-semibold text-slate-900">Schedule Recovery Sandbox</h2>
          <p className="text-sm text-slate-500">Bulk reassign appointments safely.</p>
        </div>
      </div>

      {!simulationComplete ? (
        <div className="bg-slate-50 p-6 rounded-[20px] border border-slate-200 flex flex-col items-center justify-center text-center gap-3">
          <Users size={32} className="text-slate-400" />
          <div>
            <p className="font-medium text-slate-700">8 Appointments Affected</p>
            <p className="text-sm text-slate-500 max-w-xs mt-1">
              Run the simulation engine to find available capacity and calculate the ripple effect.
            </p>
          </div>
          <Button 
            onClick={handleSimulate}
            disabled={isSimulating}
            className="mt-2 bg-black hover:bg-slate-800 px-5 py-2 rounded-full text-sm font-medium transition-colors disabled:opacity-50" > {isSimulating ? "Running Tetris Engine..." : "Run Simulation"} </Button> </div> ) : ( <div className="flex flex-col gap-4"> <div className="flex items-center gap-2"> <div className="flex-1 bg-red-50 border border-red-100 p-3 rounded-[20px] flex flex-col items-center"> <span className="text-xs uppercase font-bold tracking-wider text-red-500">Original State</span> <span className="text-lg font-semibold text-red-900 mt-1">8 Lost</span> </div> <ArrowRightLeft size={20} className="text-slate-300" />
            <div className="flex-1 bg-green-50 border border-green-100 p-3 rounded-[20px] flex flex-col items-center">
              <span className="text-xs uppercase font-bold tracking-wider text-green-500">Proposed State</span>
              <span className="text-lg font-semibold text-green-900 mt-1">5 Saved</span>
            </div>
          </div>
          
          <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-[16px] border border-slate-200">
            <ul className="list-disc pl-5 space-y-1">
              <li>3 Appointments shifted to Nisha.</li>
              <li>2 Appointments shifted to Robin.</li>
            </ul>
          </div>

          <Button 
            onClick={handleCommit}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 py-2.5 rounded-[20px] font-medium transition-colors w-full" > <Check size={18} /> Commit Changes & Send SMS
          </Button>
        </div>
      )}
    </div>
  )
}
