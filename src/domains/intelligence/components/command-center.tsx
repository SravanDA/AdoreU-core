"use client"

// AdoreU — Intelligence OS V3: Executive Command Center Shell
// Purpose: Vertical scroll through the business intelligence hierarchy.
// Rule: One story. One scroll. No tabs. No navigation.

import type { CommandCenterData } from "../actions/intelligence-v3.actions"
import { ExecutiveHealthRing } from "./v3/executive-health-ring"
import { HealthRadar } from "./v3/health-radar"
import { RiskStrip } from "./v3/risk-strip"
import { RevenueFlow } from "./v3/revenue-flow"
import { CustomerFunnel } from "./v3/customer-funnel"
import { CapacityMountain } from "./v3/capacity-mountain"
import { OpportunityMatrix } from "./v3/opportunity-matrix"
import { DecisionCards } from "./v3/decision-cards"
import { DecisionHistory } from "./v3/decision-history"

export function CommandCenter({ data }: { data: CommandCenterData }) {
  const { pulse, pipeline, salesChart } = data

  return (
    <div className="w-full min-h-screen shrink-0 bg-adu-background text-adu-text flex flex-col">
      {/* ── Section 1: Executive Health Ring ── */}
      <section className="w-full border-b border-adu-border">
        <ExecutiveHealthRing
          fitness={pulse.fitness}
          revenue={pulse.intelligence.revenue}
          healthStatus={pulse.fitness.overallScore >= 80 ? "excellent" : pulse.fitness.overallScore >= 60 ? "healthy" : pulse.fitness.overallScore >= 40 ? "watch" : "at_risk"}
        />
      </section>

      {/* ── Section 2: Business Health Radar ── */}
      <section className="w-full border-b border-adu-border">
        <HealthRadar
          dimensions={pulse.fitness.dimensions}
          biggestGain={pulse.fitness.biggestGain}
          biggestRisk={pulse.fitness.biggestRisk}
        />
      </section>

      {/* ── Section 3: Risk & Signal Strip ── */}
      <section className="w-full border-b border-adu-border">
        <RiskStrip risks={pulse.risks} />
      </section>

      {/* ── Section 4: Revenue Flow ── */}
      <section className="w-full border-b border-adu-border">
        <RevenueFlow
          revenue={pulse.intelligence.revenue}
          salesChart={salesChart}
        />
      </section>

      {/* ── Section 5: Customer Health ── */}
      <section className="w-full border-b border-adu-border">
        <CustomerFunnel
          funnel={pulse.intelligence.customer.funnel}
          vipCount={pulse.intelligence.customer.vipCount}
        />
      </section>

      {/* ── Section 6: Capacity ── */}
      <section className="w-full border-b border-adu-border">
        <CapacityMountain
          team={pulse.intelligence.team}
          operations={pulse.intelligence.operations}
        />
      </section>

      {/* ── Section 7: Opportunity Matrix ── */}
      <section className="w-full border-b border-adu-border">
        <OpportunityMatrix opportunities={pulse.opportunities} />
      </section>

      {/* ── Section 8: Recommendations ── */}
      <section className="w-full border-b border-adu-border">
        <DecisionCards recommendations={pipeline.recommendations} />
      </section>

      {/* ── Section 9: Decision History ── */}
      <section className="w-full">
        <DecisionHistory history={pulse.decisionHistory} />
      </section>
    </div>
  )
}
