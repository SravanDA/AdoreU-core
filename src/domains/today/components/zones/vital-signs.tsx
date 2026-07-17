import type { PulseData, FloorData, MissionData } from "../../types/owner-today.types"
import { HealthField } from "../signature/health-field"
import { PaceFlow } from "../signature/pace-flow"
import { AIWhisper } from "../signature/ai-whisper"
import { todaySentenceService } from "../../services/today-sentence.service"

interface VitalSignsProps {
  data: {
    pulse: PulseData
    floor: FloorData
    mission: MissionData
    whispers: string[]
  }
}

export function VitalSigns({ data }: VitalSignsProps) {
  const { pulse, floor, mission, whispers } = data
  const sentence = todaySentenceService.compose(pulse, floor, mission.dayArcData)
  
  // Dummy target calculation for demonstration purposes.
  // In a real scenario, this comes from daily target settings.
  const paceTarget = Math.max(1000, pulse.revenueEarned + 400)

  return (
    <div className="relative w-full h-[280px] rounded-[32px] overflow-hidden adu-glass border-white/5">
      <HealthField status={pulse.status} className="absolute inset-0 z-0" />
      
      <div className="relative z-10 w-full h-full flex flex-col justify-between p-8">
        <div className="flex-1 flex items-center justify-center">
          <h2 className="text-[28px] md:text-[32px] font-medium tracking-tight text-white/90 text-center max-w-2xl leading-snug">
            {sentence}
          </h2>
        </div>
        
        <div className="flex items-end justify-between w-full">
          <PaceFlow 
            earned={pulse.revenueEarned} 
            target={paceTarget}
            className="origin-bottom-left" 
          />
          
          <AIWhisper whispers={whispers} className="max-w-[400px] justify-end text-right" />
        </div>
      </div>
    </div>
  )
}

export function VitalSignsSkeleton() {
  return (
    <div className="relative w-full h-[280px] rounded-[32px] overflow-hidden adu-glass border-white/5 adu-shimmer" />
  )
}

export function VitalSignsEmpty() {
  return <VitalSignsSkeleton />
}
