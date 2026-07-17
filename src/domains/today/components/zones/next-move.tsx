import type { MissionData } from "../../types/owner-today.types"
import { UrgencyEdge } from "../signature/urgency-edge"
import { cn } from "@/lib/utils"

// AdoreU Button imported from Shadcn (or just styled div for now since we're building primitives)
// We will use standard html button with AdoreU styling

interface NextMoveProps {
  data: MissionData
  className?: string
}

export function NextMove({ data, className }: NextMoveProps) {
  const action = data.oneThing
  
  if (!action) {
    return (
      <div className={cn("relative adu-elevated rounded-3xl p-6 flex flex-col items-center justify-center h-full min-h-[200px]", className)}>
        <p className="text-white/40 text-sm font-medium">{data.brief || "All caught up"}</p>
      </div>
    )
  }

  return (
    <div className={cn("relative adu-elevated rounded-3xl p-8 overflow-hidden flex flex-col justify-between h-full min-h-[200px] group", className)}>
      <UrgencyEdge level={action.urgencyLevel} />
      
      <div>
        <h3 className="text-sm font-medium text-white/40 mb-6 uppercase tracking-wider">Next Move</h3>
        <h4 className="text-xl md:text-2xl font-semibold text-white mb-3">{action.headline}</h4>
        <p className="text-sm text-white/50 leading-relaxed max-w-[90%]">{action.context}</p>
      </div>
      
      <div className="mt-8 flex items-center justify-between">
        <button className="h-10 px-6 rounded-full bg-white text-black font-medium text-sm transition-transform hover:scale-105 active:scale-95">
          {action.primaryCta.label}
        </button>
        
        {action.secondaryCta && (
          <button className="h-10 px-4 text-sm text-white/40 hover:text-white/80 transition-colors">
            {action.secondaryCta.label}
          </button>
        )}
      </div>
    </div>
  )
}

export function NextMoveSkeleton() {
  return (
    <div className="relative adu-elevated rounded-3xl p-8 h-full min-h-[200px] flex flex-col justify-between">
      <div>
        <div className="w-20 h-4 rounded adu-shimmer mb-6" />
        <div className="w-3/4 h-7 rounded adu-shimmer mb-3" />
        <div className="w-full h-4 rounded adu-shimmer mb-2" />
        <div className="w-2/3 h-4 rounded adu-shimmer" />
      </div>
      <div className="mt-8">
        <div className="w-28 h-10 rounded-full adu-shimmer" />
      </div>
    </div>
  )
}

export function NextMoveEmpty() {
  return (
    <div className="relative adu-elevated rounded-3xl p-8 flex flex-col items-center justify-center h-full min-h-[200px]">
      <p className="text-white/40 text-sm font-medium">No actions pending</p>
    </div>
  )
}
