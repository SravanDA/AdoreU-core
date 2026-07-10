"use client"

import { useState } from "react"
import { ResourceWithAnalytics, ResourceHeatmapData, ResourceOpportunity } from "../types/resource.types"
import { ResourceHub } from "./resource-hub"
import { UtilizationHeatmap } from "./utilization-heatmap"
import { ResourceCreateModal } from "./resource-create-modal"
import { ResourceBottleneckBanner } from "./resource-bottleneck-banner"
import { ResourceOpportunityCard } from "./resource-opportunity-card"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

interface ResourceIntelligenceViewProps {
  resources: ResourceWithAnalytics[]
  heatmap: ResourceHeatmapData[]
  opportunities: ResourceOpportunity[]
}

export function ResourceIntelligenceView({ resources, heatmap, opportunities }: ResourceIntelligenceViewProps) {
  const router = useRouter()
  const [createOpen, setCreateOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"overview" | "heatmap">("overview")

  const bottlenecks = opportunities.filter(o => o.type === "bottleneck")
  const regularOpportunities = opportunities.filter(o => o.type !== "bottleneck")

  return (
    <div className="w-full min-h-screen bg-adu-background pb-32">
      <div className="w-full flex flex-col">
        
        {/* Header */}
        <section className="flex flex-col p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="flex flex-col gap-2">
              <span className="text-micro uppercase tracking-widest font-medium text-white/40">
                Business Capability
              </span>
              <h1 className="text-4xl md:text-5xl font-light tracking-tight text-white leading-none">
                Resource Intelligence
              </h1>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start md:items-center gap-4">
              <div className="flex bg-white/[0.04] p-1 rounded-full">
                {(["overview", "heatmap"] as const).map((t) => (
                  <Button
                    key={t}
                    onClick={() => setActiveTab(t)}
                    className={`px-6 py-2 text-micro uppercase tracking-widest font-bold rounded-full transition-colors ${
                      activeTab === t 
                        ? "bg-white text-black shadow-sm" 
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    {t}
                  </Button>
                ))}
              </div>

              <Button
                onClick={() => setCreateOpen(true)}
                className="bg-white text-black hover:bg-gray-200 rounded-full h-10 px-6 text-micro uppercase tracking-wider font-bold transition-colors shadow-none"
              >
                + Create Resource
              </Button>
            </div>
          </div>
        </section>

        {/* Signals Section (Only show if there are bottlenecks) */}
        {bottlenecks.length > 0 && activeTab === "overview" && (
          <section className="flex flex-col border-b border-white/15">
            {bottlenecks.map(b => (
              <ResourceBottleneckBanner 
                key={b.id}
                title={b.title}
                description={b.description}
                revenueRecovery={b.potentialRevenueGain}
              />
            ))}
          </section>
        )}

        {/* Main Content Area */}
        <div className="flex flex-col">
          {activeTab === "overview" ? (
            <>
              {/* Opportunities Grid (Only show if there are regular opps) */}
              {regularOpportunities.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 px-8 pb-8 gap-4">
                  {regularOpportunities.map(opp => (
                    <ResourceOpportunityCard key={opp.id} opportunity={opp} />
                  ))}
                </div>
              )}
              
              <ResourceHub resources={resources} />
            </>
          ) : (
            <div className="p-8">
              <UtilizationHeatmap data={heatmap} />
            </div>
          )}
        </div>

      </div>

      <ResourceCreateModal 
        open={createOpen} 
        onOpenChange={setCreateOpen} 
        onCreated={() => router.refresh()} 
      />
    </div>
  )
}
