"use client"

import { useState } from "react"
import type { BusinessOSState } from "../types/business.types"
import { BusinessFitnessRadar } from "./business-fitness-radar"
import { ArrowUpRight, AlertTriangle, TrendingUp, CheckCircle, Clock } from "lucide-react"

export function BusinessPulseView({ initialData }: { initialData: BusinessOSState }) {
  const [data] = useState<BusinessOSState>(initialData)

  return (
    <div className="w-full min-h-screen bg-adu-background pb-32">
      <div className="w-full flex flex-col">
        
        {/* --- ONE HERO --- */}
        <section className="flex flex-col border-b border-white/[0.08] p-8 md:p-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="flex flex-col gap-2">
              <span className="text-[11px] uppercase tracking-widest font-medium text-white/40">
                Primary Business Answer
              </span>
              {/* Display Typography */}
              <h1 className="text-4xl md:text-5xl font-light tracking-tight text-white leading-none">
                Current Revenue: ${data.intelligence.revenue.dialMetric.current}M
              </h1>
            </div>
            
            <div className="flex flex-col items-start md:items-end gap-1">
              <span className="text-[11px] uppercase tracking-widest font-medium text-white/40">
                Target: ${data.intelligence.revenue.dialMetric.target}M
              </span>
              <span className="text-[15px] leading-relaxed text-adu-text-secondary">
                At Risk: ${(data.intelligence.revenue.revenueAtRisk / 1000).toFixed(1)}k | Recovery Pot: ${(data.intelligence.revenue.recoveryPotential / 1000).toFixed(1)}k
              </span>
            </div>
          </div>
        </section>

        {/* --- THREE SUPPORTING SIGNALS --- */}
        <section className="grid grid-cols-1 md:grid-cols-3 border-b border-white/[0.08]">
          
          {/* Signal 1: Customer Health */}
          <div className="flex flex-col p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/[0.08]">
            <span className="text-[11px] uppercase tracking-widest font-medium text-white/40 mb-4">
              Customer Health
            </span>
            {/* Heading Typography */}
            <h2 className="text-2xl font-medium tracking-tight text-white mb-2">
              {data.intelligence.customer.vipCount} VIPs Active
            </h2>
            <div className="w-full h-[2px] bg-white/[0.04] mt-6 mb-2 relative">
               <div className="absolute top-0 left-0 h-full bg-adu-warning/20" style={{ width: `${(data.intelligence.customer.funnel.atRisk/1000)*100}%` }} />
            </div>
            <span className="text-[11px] uppercase tracking-widest text-adu-warning">
              {data.intelligence.customer.funnel.atRisk} At Risk
            </span>
          </div>

          {/* Signal 2: Team Utilization */}
          <div className="flex flex-col p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/[0.08]">
            <span className="text-[11px] uppercase tracking-widest font-medium text-white/40 mb-4">
              Team Utilization
            </span>
            {/* Heading Typography */}
            <h2 className="text-2xl font-medium tracking-tight text-white mb-2">
              {data.intelligence.team.utilizationScore}% Capacity
            </h2>
            <span className="text-[15px] leading-relaxed text-adu-text-secondary mt-6">
              {data.intelligence.team.topPerformer ? `Top: ${data.intelligence.team.topPerformer.name}` : "Optimal Distribution"}
            </span>
            {data.intelligence.team.capacityWarning && (
              <span className="text-[11px] uppercase tracking-widest text-adu-critical mt-2">
                Warning: {data.intelligence.team.capacityWarning.name}
              </span>
            )}
          </div>

          {/* Signal 3: Operations Stability */}
          <div className="flex flex-col p-8 md:p-12">
            <span className="text-[11px] uppercase tracking-widest font-medium text-white/40 mb-4">
              Operations Stability
            </span>
            {/* Heading Typography */}
            <h2 className="text-2xl font-medium tracking-tight text-white mb-2">
              {data.intelligence.operations.score} Score
            </h2>
            <span className="text-[15px] leading-relaxed text-adu-text-secondary mt-6">
              No Show Rate: {data.intelligence.operations.noShowRate}%
            </span>
            <span className={`text-[11px] uppercase tracking-widest mt-2 ${data.intelligence.operations.inventoryRiskLevel === 'high' ? 'text-adu-critical' : 'text-adu-positive'}`}>
              Inventory Risk: {data.intelligence.operations.inventoryRiskLevel}
            </span>
          </div>

        </section>

        {/* --- EVERYTHING ELSE (BELOW THE FOLD) --- */}
        <div className="w-full flex flex-col mt-24">
          <div className="p-8 md:px-16 pb-4">
            <h3 className="text-[11px] uppercase tracking-widest font-medium text-white/40">
              Deep Dive & Architecture
            </h3>
          </div>

          {/* Radar */}
          <section className="p-8 md:p-16 border-t border-white/[0.08]">
            <BusinessFitnessRadar data={data.fitness} />
          </section>

          {/* Executive Summary */}
          <section className="p-8 md:p-16 border-t border-b border-white/[0.08]">
            <h3 className="text-[15px] leading-relaxed text-white">
              {data.executiveSummary}
            </h3>
          </section>

          {/* One Thing */}
          {data.oneThing && (
            <section className="border-b border-white/[0.08] flex flex-col md:flex-row">
              <div className="w-full md:w-[200px] p-6 md:p-8 border-b md:border-b-0 md:border-r border-white/[0.08] shrink-0 bg-white/[0.02]">
                <span className="text-[11px] text-white/40 uppercase tracking-widest">
                  The One Thing
                </span>
              </div>
              <div className="p-8 md:p-12 flex flex-col gap-6 w-full">
                <div className="flex flex-col gap-2">
                  <h4 className="text-[15px] leading-relaxed text-white">
                    {data.oneThing.title}
                  </h4>
                  <p className="text-[13px] font-medium tracking-wide text-adu-text-secondary max-w-lg">
                    {data.oneThing.description}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-0 border border-white/[0.2] w-fit mt-4">
                  <button className="bg-white text-black text-[13px] font-medium tracking-wide px-6 py-3 hover:bg-gray-200 transition-colors">
                    {data.oneThing.recommendedAction?.label || "Accept & Act"}
                  </button>
                  <div className="w-px bg-white/[0.2] hidden sm:block" />
                  <button className="bg-transparent text-white text-[13px] font-medium tracking-wide px-6 py-3 hover:bg-white/[0.04] transition-colors">
                    Open Opportunity Sheet
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Business Risks */}
          {data.risks && data.risks.length > 0 && (
            <section className="border-b border-white/[0.08] flex flex-col md:flex-row">
              <div className="w-full md:w-[200px] p-6 md:p-8 border-b md:border-b-0 md:border-r border-white/[0.08] shrink-0 flex items-start gap-2 text-adu-critical bg-white/[0.02]">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5" />
                <span className="text-[11px] uppercase tracking-widest">
                  Business Risks
                </span>
              </div>
              <div className="flex flex-col w-full">
                {data.risks.slice(0, 5).map((risk, i) => (
                  <div key={risk.id} className={`p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${i !== data.risks.length - 1 ? 'border-b border-white/[0.04]' : ''} hover:bg-white/[0.02] transition-colors`}>
                    <div className="flex flex-col gap-1">
                      <span className="text-[15px] leading-relaxed text-white">{risk.title}</span>
                      <span className="text-[13px] font-medium tracking-wide text-adu-text-secondary">{risk.description}</span>
                    </div>
                    <button className="shrink-0 bg-transparent text-adu-critical border border-adu-critical/30 text-[13px] font-medium tracking-wide px-6 py-2 hover:bg-adu-critical/10 transition-colors rounded-none">
                      Resolve
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Growth Opportunities */}
          {data.opportunities && data.opportunities.length > 0 && (
            <section className="border-b border-white/[0.08] flex flex-col md:flex-row">
              <div className="w-full md:w-[200px] p-6 md:p-8 border-b md:border-b-0 md:border-r border-white/[0.08] shrink-0 flex items-start gap-2 text-adu-positive bg-white/[0.02]">
                <TrendingUp className="w-3.5 h-3.5 mt-0.5" />
                <span className="text-[11px] uppercase tracking-widest">
                  Opportunities
                </span>
              </div>
              <div className="flex flex-col w-full">
                {data.opportunities.map((opp, i) => (
                  <div key={opp.id} className={`p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${i !== (data.opportunities?.length ?? 0) - 1 ? 'border-b border-white/[0.04]' : ''} hover:bg-white/[0.02] transition-colors`}>
                    <div className="flex flex-col gap-1">
                      <span className="text-[15px] leading-relaxed text-white">{opp.title}</span>
                      <span className="text-[13px] font-medium tracking-wide text-adu-text-secondary">
                        Potential Revenue: ${opp.potentialRevenue.toLocaleString('en-US')}
                      </span>
                    </div>
                    <button className="shrink-0 bg-transparent text-white border border-white/[0.2] text-[13px] font-medium tracking-wide px-6 py-2 hover:bg-white hover:text-black transition-colors rounded-none">
                      {opp.cta}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Decision History */}
          <section className="flex flex-col md:flex-row border-b border-white/[0.08]">
              <div className="w-full md:w-[200px] p-6 md:p-8 border-b md:border-b-0 md:border-r border-white/[0.08] shrink-0 flex items-start gap-2 text-white/40 bg-white/[0.02]">
                <Clock className="w-3.5 h-3.5 mt-0.5" />
                <span className="text-[11px] uppercase tracking-widest">
                  History
                </span>
              </div>
              <div className="flex flex-col w-full">
              {data.decisionHistory.map((decision, i) => (
                <div key={decision.id} className={`p-6 md:p-8 flex flex-col gap-1 ${i !== data.decisionHistory.length - 1 ? 'border-b border-white/[0.04]' : ''}`}>
                  <div className="flex justify-between items-start">
                    <span className="text-[11px] uppercase tracking-widest text-white/40">
                      {decision.completedAt}
                    </span>
                    <div className="flex items-center gap-1.5 text-adu-positive">
                      <CheckCircle className="w-3 h-3" />
                      <span className="text-[13px] font-medium tracking-wide">{decision.impact}</span>
                    </div>
                  </div>
                  <span className="text-[15px] leading-relaxed text-white mt-1">
                    {decision.title}
                  </span>
                </div>
              ))}
            </div>
          </section>

        </div>

      </div>
    </div>
  )
}
