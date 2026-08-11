"use client"

import { useSearchParams } from "next/navigation"
import { useEffect } from "react"
import { EmptyState } from "@/components/ui/empty-state"
import { SalesAppointmentsView } from "./sales-appointments-view"
import { SalesListView } from "@/domains/revenue/components/sales-list-view"
import { SalesRefundView } from "./sales-refund-view"

// F4: Consolidated tabs — each one is clearly a different thing.
// "Ready to Pay" = completed appointments awaiting payment (a list, not an action)
// "Outstanding" = invoices with pending balance (a list, not an action)
// "Retail Sale" = opens POS for product/quick-sale sales (an action)
// The checkout path for appointments is: Calendar → click appointment → "Checkout & Pay"
const TABS = [
  { id: "recent-transactions", label: "Recent Transactions" },
  { id: "appointment-checkout", label: "Ready to Pay" },
  { id: "collect-payment", label: "Outstanding" },
  { id: "new-sale", label: "Retail Sale" },
  { id: "refund", label: "Refund" },
  { id: "draft-bills", label: "Draft Bills" },
  { id: "receipts", label: "Receipts" },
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

function RetailSaleView() {
  useEffect(() => {
    // F1: immediately open the global quick-sale workspace
    window.dispatchEvent(new Event("open-quick-sale"))
  }, [])

  return (
    <div className="py-20 px-8 max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[500px]">
      <EmptyState
        heading="Retail Sale"
        body="The sale workspace should have opened. If not, use the + button in the top bar."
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
      <div key={activeTab} className="animate-in fade-in slide-in-from-bottom-2 duration-500 flex-1 overflow-y-auto min-h-0">
        {activeTab === "recent-transactions" && <SalesListView />}
        {activeTab === "appointment-checkout" && <SalesAppointmentsView />}
        {activeTab === "collect-payment" && <SalesListView initialFilters={{ status: "pending" }} />}
        {activeTab === "new-sale" && <RetailSaleView />}
        {activeTab === "refund" && <SalesRefundView />}
        {activeTab === "draft-bills" && <SalesListView initialFilters={{ status: "draft" }} />}
        {activeTab === "receipts" && <SalesListView initialFilters={{ status: "paid" }} />}
      </div>
    </div>
  )
}
