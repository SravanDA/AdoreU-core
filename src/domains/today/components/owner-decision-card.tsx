"use client"

import type { OwnerDecision } from "@/domains/intelligence/types/owner-intelligence.types"
import { Button } from "@/components/ui/button"
import { Target, AlertCircle, Zap, Shield, Sparkles } from "lucide-react"

interface Props {
  decision: OwnerDecision
  isOneThing?: boolean
  onAction: (decisionId: string) => void
}

export function OwnerDecisionCard({ decision, isOneThing = false, onAction }: Props) {
  
  const getIcon = () => {
    switch (decision.type) {
      case "revenue": return <Zap className="w-5 h-5 text-adu-sky" />
      case "capacity": return <Target className="w-5 h-5 text-adu-rose" />
      case "retention": return <HeartIcon className="w-5 h-5 text-adu-periwinkle" />
      case "team": return <Sparkles className="w-5 h-5 text-yellow-400" />
      default: return <Shield className="w-5 h-5 text-white/50" />
    }
  }

  if (isOneThing) {
    return (
      <div className="flex flex-col gap-5">
        <h2 className="text-[10px] font-bold text-adu-rose uppercase tracking-widest flex items-center gap-2">
          <Target className="w-3 h-3" />
          The One Thing
        </h2>
        <div className="bg-gradient-to-br from-white/[0.05] to-transparent border border-white/[0.1] rounded-[32px] p-8 md:p-12 relative overflow-hidden">
          {/* Accent glow */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-adu-rose/10 rounded-full blur-[80px] pointer-events-none" />
          
          <div className="relative z-10 max-w-2xl">
            <p className="text-[28px] md:text-[36px] font-light text-white tracking-tight leading-[1.1] mb-6">
              {decision.title}
            </p>
            <p className="text-[16px] md:text-[18px] text-white/60 font-light leading-relaxed mb-8">
              {decision.description}
            </p>
            
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <Button 
                onClick={() => onAction(decision.id)}
                className="bg-white text-black hover:bg-white/90 rounded-none h-14 px-8 text-[15px] font-medium shadow-[0_0_40px_rgba(255,255,255,0.1)] transition-transform active:scale-95"
              >
                {decision.primaryActionLabel}
              </Button>
              <Button 
                onClick={() => onAction(decision.id)}
                variant="outline"
                className="border-white/[0.1] bg-transparent text-white hover:bg-white/[0.05] rounded-none h-14 px-8 text-[15px] font-medium"
              >
                {decision.secondaryActionLabel}
              </Button>
              {decision.impact && (
                <div className="sm:ml-auto flex items-center gap-2 px-4 py-2 rounded-none bg-adu-rose/10 border border-adu-rose/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-adu-rose adu-shimmer" />
                  <span className="text-[12px] font-bold text-adu-rose uppercase tracking-widest">{decision.impact}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Standard Decision Card
  return (
    <div className="bg-white/[0.02] border border-white/[0.04] rounded-none p-6 hover:bg-white/[0.03] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center shrink-0">
          {getIcon()}
        </div>
        <div>
          <h3 className="text-[16px] font-medium text-white tracking-tight mb-1">{decision.title}</h3>
          <p className="text-[14px] font-light text-white/50 leading-relaxed mb-3">{decision.description}</p>
          {decision.impact && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-white/[0.04] border border-white/[0.08] text-[11px] font-medium text-white/60">
              {decision.impact}
            </span>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-3 shrink-0">
        <Button 
          onClick={() => onAction(decision.id)}
          variant="outline"
          className="border-white/[0.08] bg-transparent text-white hover:bg-white/[0.04] rounded-none h-10 px-4 text-[13px] font-medium"
        >
          {decision.secondaryActionLabel}
        </Button>
        <Button 
          onClick={() => onAction(decision.id)}
          className="bg-white/10 hover:bg-white/20 text-white rounded-none h-10 px-5 text-[13px] font-medium shadow-none border-0"
        >
          {decision.primaryActionLabel}
        </Button>
      </div>
    </div>
  )
}

function HeartIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  )
}
