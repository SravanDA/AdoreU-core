"use client"

import { useSearchParams, useRouter } from "next/navigation"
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
  const router = useRouter()
  
  const queryTab = searchParams.get("tab") as Tab
  const activeTab = TABS.find(t => t.id === queryTab) ? queryTab : "services"

  return (
    <div className="flex h-full bg-adu-background">
      {/* Sub Navigation Sidebar */}
      <div className="w-[240px] shrink-0 border-r border-adu-border bg-adu-background pt-6 px-3 flex flex-col gap-4">
        <h2 className="text-[20px] font-semibold text-adu-text px-3 tracking-tight">Catalog</h2>
        <nav className="space-y-0.5">
          {TABS.map(item => (
            <button
              key={item.id}
              onClick={() => router.push(`/catalog?tab=${item.id}`)}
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

      {/* Tab Content */}
      <div key={activeTab} className="animate-in fade-in slide-in-from-bottom-2 duration-500 flex-1 overflow-hidden bg-adu-background">
        {activeTab === "services" && <ServiceListView />}
        {activeTab === "products" && <ProductListView />}
        {activeTab === "memberships" && <MembershipListView />}
        {activeTab === "packages" && <PackageListView />}
        {activeTab === "gift-cards" && <GiftCardListView />}
      </div>
    </div>
  )
}
