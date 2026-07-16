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
import { StockOrdersView } from "@/domains/catalog/inventory/components/stock-orders-view"
import { StocktakesView } from "@/domains/catalog/inventory/components/stocktakes-view"
import { SuppliersView } from "@/domains/catalog/inventory/components/suppliers-view"
import { StaffPerformanceView } from "./staff-performance-view"

const TABS = [
  { id: "members", label: "Team Members" },
  { id: "shifts", label: "Shifts" },
  { id: "timesheets", label: "Timesheets" },
  { id: "pay-runs", label: "Pay Runs" },
  { id: "resources", label: "Resources" },
  { id: "stocktakes", label: "Stocktakes" },
  { id: "orders", label: "Stock Orders" },
  { id: "suppliers", label: "Suppliers" },
  { id: "performance", label: "Performance Matrix" },
] as const

type Tab = typeof TABS[number]["id"]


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
        {activeTab === "stocktakes" && <StocktakesView />}
        {activeTab === "orders" && <StockOrdersView />}
        {activeTab === "suppliers" && <SuppliersView />}
        {activeTab === "performance" && <StaffPerformanceView />}
      </div>
    </div>
  )
}
