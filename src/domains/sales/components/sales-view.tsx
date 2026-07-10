"use client"

import { useSearchParams } from "next/navigation"
import { EmptyState } from "@/components/ui/empty-state"
import { SalesAppointmentsView } from "./sales-appointments-view"
import { SalesListView } from "@/domains/revenue/components/sales-list-view"

const TABS = [
  { id: "new-sale", label: "New Sale" },
  { id: "appointment-checkout", label: "Appointment Checkout" },
  { id: "collect-payment", label: "Collect Payment" },
  { id: "refund", label: "Refund" },
  { id: "recent-transactions", label: "Recent Transactions" },
  { id: "pending-payments", label: "Pending Payments" },
  { id: "draft-bills", label: "Draft Bills" },
  { id: "receipts", label: "Receipts" },
  { id: "transaction-search", label: "Transaction Search" },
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

function NewSaleView() {
  return (
    <div className="py-20 px-8 max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[500px]">
      <EmptyState
        heading="New Sale"
        body="Use the + button in the top navigation bar to launch the Point of Sale and process walk-ins, retail sales, or memberships."
      />
    </div>
  )
}

export function SalesView() {
  const searchParams = useSearchParams()
  
  const queryTab = searchParams.get("tab") as Tab
  const activeTab = TABS.find(t => t.id === queryTab) ? queryTab : "recent-transactions"

  return (
    <div className="w-full h-full flex flex-col bg-adu-background">
      {/* Tab Content */}
      <div key={activeTab} className="animate-in fade-in slide-in-from-bottom-2 duration-500 flex-1 overflow-y-auto min-h-0">
        
        {/* Primary Actions */}
        {activeTab === "new-sale" && <NewSaleView />}
        {activeTab === "appointment-checkout" && <SalesAppointmentsView />}
        {activeTab === "collect-payment" && <SalesListView initialFilters={{ status: "pending" }} />}
        {activeTab === "refund" && <StubView title="Refund" description="Search for an invoice to process a full or partial refund." />}
        
        {/* Secondary Sections */}
        {activeTab === "recent-transactions" && <SalesListView />}
        {activeTab === "pending-payments" && <SalesListView initialFilters={{ status: "pending" }} />}
        {activeTab === "draft-bills" && <SalesListView initialFilters={{ status: "draft" }} />}
        {activeTab === "receipts" && <SalesListView initialFilters={{ status: "paid" }} />}
        {activeTab === "transaction-search" && <SalesListView />}
      </div>
    </div>
  )
}
