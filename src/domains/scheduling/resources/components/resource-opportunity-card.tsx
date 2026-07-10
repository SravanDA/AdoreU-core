"use client"

import { Sparkles, ArrowRight } from "lucide-react"
import { ResourceOpportunity } from "../types/resource.types"
import { Button } from "@/components/ui/button"

interface OpportunityCardProps {
  opportunity: ResourceOpportunity
}

export function ResourceOpportunityCard({ opportunity }: OpportunityCardProps) {
  return (
    <div className="flex flex-col p-8 bg-transparent border border-white/15 rounded-[24px] hover:border-white/30 transition-colors group relative overflow-hidden">

      <div className="flex items-center gap-2 mb-4 relative z-10">
        <Sparkles className="w-3.5 h-3.5 text-adu-positive" />
        <span className="text-micro uppercase tracking-widest font-bold text-adu-positive">
          Opportunity Engine
        </span>
      </div>

      <div className="flex flex-col gap-1 mb-6 relative z-10">
        <h4 className="text-subheading font-medium text-white">{opportunity.title}</h4>
        <p className="text-caption text-adu-text-secondary leading-relaxed">{opportunity.description}</p>
      </div>

      <div className="mt-auto flex items-end justify-between relative z-10">
        <div className="flex flex-col gap-1">
          <span className="text-micro uppercase tracking-widest font-bold text-white/40">Est. Gain</span>
          <span className="text-body1 font-medium text-white">${opportunity.potentialRevenueGain.toLocaleString()}</span>
        </div>
        <Button className="flex items-center gap-2 text-micro uppercase tracking-wider font-bold group-hover:text-adu-positive transition-colors"> {opportunity.cta} <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  )
}
