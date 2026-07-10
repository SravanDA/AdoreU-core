"use client"

import { useSearchParams } from "next/navigation"
import { EmptyState } from "@/components/ui/empty-state"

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
  
  const queryTab = searchParams.get("tab") as Tab
  const activeTab = TABS.find(t => t.id === queryTab) ? queryTab : "campaigns"

  return (
    <div className="w-full h-full flex flex-col bg-adu-background">
      {/* Content Area */}
      <div key={activeTab} className="flex-1 overflow-y-auto animate-in fade-in slide-in-from-bottom-2 duration-300 min-h-0">
        {activeTab === "campaigns" && <StubView title="Campaigns" description="Design and launch targeted marketing campaigns to engage your audience." />}
        {activeTab === "automations" && <StubView title="Automations" description="Set up automated workflows to nurture leads and re-engage clients." />}
        {activeTab === "broadcasts" && <StubView title="Broadcasts" description="Send mass emails or SMS updates to your entire customer base." />}
      </div>
    </div>
  )
}
