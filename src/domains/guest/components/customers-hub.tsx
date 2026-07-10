"use client"

import { useSearchParams } from "next/navigation"
import { CustomerListView } from "./customer-list-view"
import { EmptyState } from "@/components/ui/empty-state"

const TABS = [
  { id: "list", label: "Client List" },
  { id: "reviews", label: "Reviews" },
  { id: "forms", label: "Forms" },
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

export function CustomersHub() {
  const searchParams = useSearchParams()
  
  const queryTab = searchParams.get("tab") as Tab
  const activeTab = TABS.find(t => t.id === queryTab) ? queryTab : "list"

  return (
    <div className="w-full h-full flex flex-col bg-adu-background">
      {/* Content Area */}
      <div key={activeTab} className="flex-1 overflow-y-auto animate-in fade-in slide-in-from-bottom-2 duration-300 min-h-0">
        {activeTab === "list" && <CustomerListView />}
        {activeTab === "reviews" && <StubView title="Reviews" description="Manage and respond to client reviews." />}
        {activeTab === "forms" && <StubView title="Forms" description="View and manage intake forms and waivers." />}
      </div>
    </div>
  )
}
