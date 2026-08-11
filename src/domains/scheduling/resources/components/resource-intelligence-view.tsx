"use client"

import { useState } from "react"
import { ResourceWithAnalytics, ResourceHeatmapData, ResourceOpportunity } from "../types/resource.types"
import { ResourceHub } from "./resource-hub"
import { UtilizationHeatmap } from "./utilization-heatmap"
import { ResourceCreateModal } from "./resource-create-modal"
import { ResourceBottleneckBanner } from "./resource-bottleneck-banner"
import { ResourceOpportunityCard } from "./resource-opportunity-card"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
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
              <span className="text-micro uppercase tracking-tight font-medium text-adu-text-muted">
                Business Capability
              </span>
              <h1 className="text-xl tracking-tight md:text-xl tracking-tight font-light tracking-tight text-adu-text leading-none">
                Resource Intelligence
              </h1>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start md:items-center gap-4">
              <div className="flex bg-adu-surface p-1 rounded-full relative">
                {(["overview", "heatmap"] as const).map((t) => {
                  const isActive = activeTab === t;
                  return (
                    <button
                      key={t}
                      onClick={() => setActiveTab(t)}
                      className={`relative px-6 py-2 text-micro uppercase tracking-tight font-medium rounded-full transition-colors ${
                        isActive 
                          ? "text-adu-text-inverse" 
                          : "text-adu-text-secondary hover:text-adu-text"
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="resource-intel-tab"
                          className="absolute inset-0 bg-adu-neon text-white border-transparent  rounded-full"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                      <span className="relative z-10">{t}</span>
                    </button>
                  )
                })}
              </div>

              <Button
                onClick={() => setCreateOpen(true)}
                className="bg-adu-neon text-white border-transparent text-adu-text-inverse hover:opacity-90 rounded-full h-6 px-6 text-micro uppercase tracking-tight font-medium transition-colors "
              >
                + Create Resource
              </Button>
            </div>
          </div>
        </section>

        {/* Signals Section (Only show if there are bottlenecks) */}
        {bottlenecks.length > 0 && activeTab === "overview" && (
          <section className="flex flex-col border-b border-adu-border">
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
