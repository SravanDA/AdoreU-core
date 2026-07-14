"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles } from "lucide-react"
import type { Opportunity } from "@/domains/intelligence/types/intelligence.types"

interface OpportunityListProps {
  opportunities: Opportunity[]
  onAction: (id: string) => void
}

export function OpportunityList({ opportunities, onAction }: OpportunityListProps) {
  if (opportunities.length === 0) {
    return (
      <Card className="p-8 bg-adu-surface border-transparent rounded-none h-full flex flex-col">
        <h3 className="text-[17px] font-medium text-adu-text mb-2">Opportunities</h3>
        <p className="text-adu-text-secondary text-[13px] mb-8">Revenue and relationship growth.</p>
        <div className="flex flex-col items-center justify-center flex-1 text-center min-h-[160px]">
          <div className="w-10 h-10 bg-adu-surface rounded-full flex items-center justify-center mb-4">
            <Sparkles className="w-5 h-5 text-adu-text-muted" />
          </div>
          <p className="text-adu-text-secondary text-[14px]">No new opportunities right now.</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-8 bg-adu-surface border-transparent rounded-none h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[17px] font-medium text-adu-text">Opportunities</h3>
        <span className="text-[11px] font-medium px-2 py-0.5 rounded-none bg-adu-positive/10 text-adu-positive">
          {opportunities.length} Available
        </span>
      </div>
      <p className="text-adu-text-secondary text-[13px] mb-8">Revenue and relationship growth.</p>
      
      <div className="flex flex-col gap-2 overflow-y-auto flex-1">
        {opportunities.map(opp => {
          let cta = "Take Action"
          const titleLower = opp.title.toLowerCase()
          if (titleLower.includes("upsell") || titleLower.includes("renew")) cta = "Pitch Membership"
          if (titleLower.includes("lost") || titleLower.includes("rebook")) cta = "Rebook Client"

          return (
            <div 
              key={opp.id} 
              className="group flex flex-col p-4 rounded-none hover:bg-adu-surface-hover border border-transparent hover:border-adu-border transition-all"
            >
              <div className="flex justify-between items-start gap-4 mb-2">
                <h4 className="text-[15px] font-medium text-adu-text tracking-tight leading-snug">{opp.title}</h4>
                {opp.potentialValue && (
                  <span className="text-[12px] font-semibold text-adu-positive shrink-0 bg-adu-positive/10 px-2 py-0.5 rounded-none">
                    +₹{Number(opp.potentialValue).toFixed(0)}
                  </span>
                )}
              </div>
              
              <div className="mb-4">
                <p className="text-[13px] text-adu-text-secondary leading-relaxed">{opp.description}</p>
              </div>

              <div className="mt-auto flex justify-start">
                <button 
                  className="text-[13px] font-medium text-adu-text-secondary hover:text-adu-text flex items-center transition-colors"
                  onClick={() => onAction(opp.id)}
                >
                  {cta} <ArrowRight className="w-3 h-3 ml-1.5 opacity-70" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
