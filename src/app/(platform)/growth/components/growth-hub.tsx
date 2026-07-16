"use client"

import { useSearchParams } from "next/navigation"
import { CampaignsView } from "./campaigns-view"
import { GrowthAutomationsView } from "./growth-automations-view"
import { GrowthBroadcastsView } from "./growth-broadcasts-view"

const TABS = [
  { id: "campaigns", label: "Campaigns" },
  { id: "automations", label: "Automations" },
  { id: "broadcasts", label: "Broadcasts" },
] as const

type Tab = typeof TABS[number]["id"]

export function GrowthHub() {
  const searchParams = useSearchParams()
  
  const queryTab = searchParams.get("tab") as Tab
  const activeTab = TABS.find(t => t.id === queryTab) ? queryTab : "campaigns"

  return (
    <div className="flex h-full bg-adu-background">

      {/* Content Area */}
      <div key={activeTab} className="flex-1 overflow-y-auto animate-in fade-in slide-in-from-bottom-2 duration-300 min-h-0 bg-adu-background">
        {activeTab === "campaigns" && <CampaignsView />}
        {activeTab === "automations" && <GrowthAutomationsView />}
        {activeTab === "broadcasts" && <GrowthBroadcastsView />}
      </div>
    </div>
  )
}
