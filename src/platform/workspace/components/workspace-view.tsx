"use client"

// AdoreU — Workspace View
// Tabs: Team · Services
// Design: Clean tab UI, separated card sections.

import { useState } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { RevenueManagement } from "@/platform/workspace/components/revenue-management"
import { GuestExperience } from "@/platform/workspace/components/guest-experience"
import { Extensions } from "@/platform/workspace/components/extensions"
import { BusinessProfile } from "@/platform/workspace/components/business-profile"

const TABS = [
  { id: "business", label: "Business Profile" },
  { id: "revenue", label: "Revenue & Payouts" },
  { id: "guest", label: "Guest Experience" },
  { id: "extensions", label: "Extensions" },
] as const

type Tab = typeof TABS[number]["id"]

export function WorkspaceView() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  
  const queryTab = searchParams.get("tab") as Tab
  const initialTab = TABS.find(t => t.id === queryTab) ? queryTab : "business"
  
  const [tab, setTab] = useState<Tab>(initialTab)

  const handleTabChange = (newTab: Tab) => {
    setTab(newTab)
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", newTab)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b border-adu-border bg-adu-surface px-8 md:px-12 py-8">
        <h1 className="text-base font-medium text-adu-text mb-4">Settings</h1>

        {/* Tab Bar */}
        <div className="flex gap-1 overflow-x-auto hide-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => handleTabChange(t.id)}
              className={`px-4 py-2 rounded-[12px] text-sm transition-all whitespace-nowrap ${ tab === t.id ? "bg-adu-surface-hover text-adu-text font-medium" : "text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover" }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div key={tab} className="animate-in fade-in slide-in-from-bottom-2 duration-500 flex-1 overflow-y-auto">
        {tab === "business" && <BusinessProfile />}
        {tab === "revenue" && <RevenueManagement />}
        {tab === "guest" && <GuestExperience />}
        {tab === "extensions" && <Extensions />}
      </div>
    </div>
  )
}
