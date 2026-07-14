"use client"

// AdoreU — Team Hub (Fresha 2.0)
// Design: Tab-based navigation for Team Members, Shifts, Timesheets, Pay Runs.
// Fresha pattern: Sub-navigation within team module.

import { useSearchParams } from "next/navigation"
import { TeamManagement } from "./team-management"
import { ShiftsView } from "./shifts-view"
import { TimesheetsView } from "./timesheets-view"
import { PayRunsView } from "./pay-runs-view"
import { ResourceTabContainer } from "@/domains/scheduling/resources/components/resource-tab-container"

const TABS = [
  { id: "members", label: "Team Members" },
  { id: "shifts", label: "Shifts" },
  { id: "timesheets", label: "Timesheets" },
  { id: "pay-runs", label: "Pay Runs" },
  { id: "resources", label: "Resources" },
  { id: "stocktakes", label: "Stocktakes" },
  { id: "orders", label: "Stock Orders" },
  { id: "suppliers", label: "Suppliers" },
] as const

type Tab = typeof TABS[number]["id"]

import { EmptyState } from "@/components/ui/empty-state"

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

export function TeamHub() {
  const searchParams = useSearchParams()
  
  const queryTab = searchParams.get("tab") as Tab
  const activeTab = TABS.find(t => t.id === queryTab) ? queryTab : "members"

  return (
    <div className="flex h-full bg-adu-background">

      {/* Content Area */}
      <div key={activeTab} className="flex-1 overflow-y-auto animate-in fade-in slide-in-from-bottom-2 duration-300 min-h-0 bg-adu-background">
        {activeTab === "members" && <TeamManagement />}
        {activeTab === "shifts" && <ShiftsView />}
        {activeTab === "timesheets" && <TimesheetsView />}
        {activeTab === "pay-runs" && <PayRunsView />}
        {activeTab === "resources" && <ResourceTabContainer />}
        {activeTab === "stocktakes" && <StubView title="Stocktakes" description="Manage your inventory counts and stock levels here." />}
        {activeTab === "orders" && <StubView title="Stock Orders" description="Create and manage purchase orders to replenish your inventory." />}
        {activeTab === "suppliers" && <StubView title="Suppliers" description="Manage your product suppliers and vendor relationships." />}
      </div>
    </div>
  )
}
