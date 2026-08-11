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
    <div className="bg-adu-surface border-b border-adu-critical/20 px-8 md:px-12 py-4 flex items-center justify-between adu-reveal relative z-40">
      <div className="flex items-center gap-4">
        <div className="w-6 h-6 bg-adu-critical/10 flex items-center justify-center rounded-[12px]">
          <AlertTriangle className="w-5 h-5 text-adu-critical/70" strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-body font-medium text-adu-critical/70 uppercase tracking-tight leading-none mb-1.5">
            Immediate Action Required
          </p>
          <p className="text-caption text-adu-text-secondary font-medium">
            {conflicts[0].impact}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button onClick={() => onResolve(conflicts[0].ref)} className="h-6 text-caption2 font-medium uppercase tracking-tight bg-adu-critical/10 text-adu-critical/70 hover:bg-adu-critical/20 border border-adu-critical/20 rounded-[12px] px-6 ">
          {conflicts[0].suggestedAction}
        </Button>
      </div>
    </div>
  )
}
