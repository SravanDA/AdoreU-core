"use client"

import { useSearchParams } from "next/navigation"
import { ServiceListView } from "@/domains/catalog/components/service/service-list-view"
import { MembershipListView } from "@/domains/catalog/components/membership/membership-list-view"
import { PackageListView } from "@/domains/catalog/components/package/package-list-view"
import { ProductListView } from "@/domains/catalog/components/product/product-list-view"
import { GiftCardListView } from "@/domains/catalog/components/gift-card/gift-card-list-view"
import { EmptyState } from "@/components/ui/empty-state"

const TABS = [
  { id: "services", label: "Services" },
  { id: "products", label: "Retail Products" },
  { id: "memberships", label: "Memberships" },
  { id: "packages", label: "Packages" },
  { id: "gift-cards", label: "Gift Cards" },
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

export function CatalogView() {
  const searchParams = useSearchParams()
  
  const queryTab = searchParams.get("tab") as Tab
  const activeTab = TABS.find(t => t.id === queryTab) ? queryTab : "services"

  return (
    <div className="w-full h-full flex flex-col bg-adu-background">

      {/* Tab Content */}
      <div key={activeTab} className="animate-in fade-in slide-in-from-bottom-2 duration-500 flex-1 overflow-y-auto min-h-0">
        {activeTab === "services" && <ServiceListView />}
        {activeTab === "products" && <ProductListView />}
        {activeTab === "memberships" && <MembershipListView />}
        {activeTab === "packages" && <PackageListView />}
        {activeTab === "gift-cards" && <GiftCardListView />}
      </div>
    </div>
  )
}
