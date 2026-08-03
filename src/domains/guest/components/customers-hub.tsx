"use client"

import { useSearchParams } from "next/navigation"
import { CustomerListView } from "./customer-list-view"
import { CustomerReviewsView } from "./customer-reviews-view"
import { CustomerFormsView } from "./customer-forms-view"
import { ClientGalaxy } from "./client-galaxy"

const TABS = [
  { id: "list", label: "Client List" },
  { id: "galaxy", label: "Client Map" },
  { id: "reviews", label: "Reviews" },
  { id: "forms", label: "Forms" },
] as const

type Tab = typeof TABS[number]["id"]

export function CustomersHub() {
  const searchParams = useSearchParams()
  
  const queryTab = searchParams.get("tab") as Tab
  const activeTab = TABS.find(t => t.id === queryTab) ? queryTab : "list"

  return (
    <div className="w-full h-full flex flex-col bg-adu-background">
      {/* Content Area */}
      <div key={activeTab} className={`flex-1 min-h-0 animate-in fade-in slide-in-from-bottom-2 duration-300 ${activeTab === "galaxy" ? "overflow-hidden" : "overflow-y-auto"}`}>
        {activeTab === "galaxy" && <ClientGalaxy />}
        {activeTab === "list" && <CustomerListView />}
        {activeTab === "reviews" && <CustomerReviewsView />}
        {activeTab === "forms" && <CustomerFormsView />}
      </div>
    </div>
  )
}
