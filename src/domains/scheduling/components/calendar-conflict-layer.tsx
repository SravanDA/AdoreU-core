"use client"

import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ConflictItem {
  type: string
  impact: string
  suggestedAction: string
  ref: any
}

interface ScheduleConflictLayerProps {
  conflicts: ConflictItem[]
  onResolve: (appt: any) => void
}

export function ScheduleConflictLayer({ conflicts, onResolve }: ScheduleConflictLayerProps) {
  if (conflicts.length === 0) return null

  return (
    <div className="bg-[#1C1212] border-b border-red-500/20 px-8 md:px-12 py-4 flex items-center justify-between adu-reveal relative z-40">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-red-500/10 flex items-center justify-center rounded-[20px]">
          <AlertTriangle className="w-5 h-5 text-red-400" strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-body font-semibold text-red-400 uppercase tracking-wider leading-none mb-1.5">
            Immediate Action Required
          </p>
          <p className="text-caption text-adu-text-secondary font-medium">
            {conflicts[0].impact}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button onClick={() => onResolve(conflicts[0].ref)} className="h-10 text-caption2 font-semibold uppercase tracking-wider bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 rounded-[20px] px-6 shadow-none">
          {conflicts[0].suggestedAction}
        </Button>
      </div>
    </div>
  )
}
