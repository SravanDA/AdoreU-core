"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { EmptyState } from "@/components/ui/empty-state"
import { CampaignsView } from "./campaigns-view"

const TABS = [
  { id: "campaigns", label: "Campaigns" },
  { id: "automations", label: "Automations" },
  { id: "broadcasts", label: "Broadcasts" },
] as const

type Tab = typeof TABS[number]["id"]

function StubView({ title, description }: { title: string, description: string }) {
  return (
    <div className="py-20 px-8 max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[500px]">
      <EmptyState
        heading={title}
        body={description}
      />
    </div>
  )
}

export function GrowthHub() {
  const searchParams = useSearchParams()
  const router = useRouter()
  
  const queryTab = searchParams.get("tab") as Tab
  const activeTab = TABS.find(t => t.id === queryTab) ? queryTab : "campaigns"

  return (
    <div className="flex h-full bg-adu-background">
      {/* Sub Navigation Sidebar */}
      <div className="w-[240px] shrink-0 border-r border-adu-border bg-adu-background pt-6 px-3 flex flex-col gap-4">
        <h2 className="text-[20px] font-semibold text-adu-text px-3 tracking-tight">Growth</h2>
        <nav className="space-y-0.5">
          {TABS.map(item => (
            <button
              key={item.id}
              onClick={() => router.push(`/growth?tab=${item.id}`)}
              className={`w-full flex items-center justify-start px-3 py-2 h-10 rounded-lg text-[15px] font-medium transition-colors border-none ${
                activeTab === item.id 
                  ? "text-adu-text bg-adu-surface-hover" 
                  : "text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content Area */}
      <div key={activeTab} className="flex-1 overflow-y-auto animate-in fade-in slide-in-from-bottom-2 duration-300 min-h-0 bg-adu-background">
        {activeTab === "campaigns" && <CampaignsView />}
        {activeTab === "automations" && <StubView title="Automations" description="Set up automated workflows to nurture leads and re-engage clients." />}
        {activeTab === "broadcasts" && <StubView title="Broadcasts" description="Send mass emails or SMS updates to your entire customer base." />}
      </div>
    </div>
  )
}
