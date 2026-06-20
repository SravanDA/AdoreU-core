"use client"

// AdoreU — Workspace View
// Tabs: Team · Services
// Design: Clean tab UI, separated card sections.

import { useState } from "react"
import { TeamManagement } from "@/domains/team/components/team-management"
import { ServiceManagement } from "@/domains/services/components/service-management"
import { RevenueManagement } from "@/domains/workspace/components/revenue-management"
import { InventoryManagement } from "@/domains/inventory/components/inventory-management"

const TABS = [
  { id: "team", label: "Team" },
  { id: "services", label: "Services" },
  { id: "revenue", label: "Revenue" },
  { id: "inventory", label: "Inventory" },
] as const

type Tab = typeof TABS[number]["id"]

export function WorkspaceView() {
  const [tab, setTab] = useState<Tab>("team")

  return (
    <div className="w-full h-full flex flex-col">
      <div className="border-b border-white/[0.08] bg-white/[0.01] pt-10">
        <div className="px-8 md:px-12 mb-8">
          <h1 className="text-[2rem] font-light text-white tracking-tight leading-none">Workspace</h1>
        </div>

        {/* Tab Bar */}
        <div className="flex px-8 md:px-12 gap-8">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`pb-4 text-[11px] font-bold uppercase tracking-widest transition-colors border-b-2 ${ tab === t.id ? "border-white text-white" : "border-transparent text-white/40 hover:text-white" }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div key={tab} className="animate-in fade-in slide-in-from-bottom-2 duration-500 flex-1">
        {tab === "team" && <TeamManagement />}
        {tab === "services" && <ServiceManagement />}
        {tab === "revenue" && <RevenueManagement />}
        {tab === "inventory" && <InventoryManagement />}
      </div>
    </div>
  )
}
