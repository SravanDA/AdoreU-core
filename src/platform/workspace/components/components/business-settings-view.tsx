"use client"

import { useState } from "react"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { 
  Building2, CalendarDays, Tag, Smile, CreditCard, Users, FileText, Smartphone 
} from "lucide-react"

import { BusinessProfile } from "@/platform/workspace/components/business-profile"
import { GuestExperience } from "@/platform/workspace/components/guest-experience"
import { RevenueManagement } from "@/platform/workspace/components/revenue-management"
import { Extensions } from "@/platform/workspace/components/extensions"
import { ReceiptsPrintingSettings } from "./receipts-printing-settings"
import { EmptyState } from "@/components/ui/empty-state"
import { TaxSettings } from "@/platform/workspace/components/tax-settings"
import { DiscountSettings } from "@/platform/workspace/components/discount-settings"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

function StubView({ title, description, onBack }: { title: string, description: string, onBack: () => void }) {
  return (
    <div className="py-10 flex flex-col items-start min-h-[500px] w-full">
      <button onClick={onBack} className="text-sm /60 hover: mb-6">← Back to Settings</button> <h2 className="text-3xl font-semibold mb-2 tracking-tight">{title}</h2> <div className="mt-8 w-full max-w-3xl"> <EmptyState heading="Configuration Locked"
          body={description}
        />
      </div>
    </div>
  )
}

const SETTINGS_CARDS = [
  { id: "profile", title: "Business setup", desc: "Customize business details and manage locations.", icon: Building2 },
  { id: "resources", title: "Scheduling", desc: "Set your availability, manage bookable resources and online booking preferences.", icon: CalendarDays },
  { id: "taxes", title: "Sales", desc: "Configure payment methods, taxes, receipts, service charges and gift cards.", icon: Tag },
  { id: "guest_experience", title: "Clients", desc: "Customize client sources and manage client tags.", icon: Smile },
  { id: "payments", title: "Billing", desc: "Manage AdoreU invoices, text messages, add-ons and billing.", icon: CreditCard },
  { id: "team", title: "Team", desc: "Manage permissions, compensation and time-off.", icon: Users },
  { id: "forms", title: "Forms", desc: "Configure templates for client forms.", icon: FileText },
  { id: "terminals", title: "Payments", desc: "Configure payment methods, terminals.", icon: Smartphone },
]

interface BusinessSettingsViewProps {
  onSignOut: () => void
}

export function BusinessSettingsView({ onSignOut }: BusinessSettingsViewProps) {
  const [activeItem, setActiveItem] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("settings")

  const renderContent = () => {
    const onBack = () => setActiveItem(null)

    switch (activeItem) {
      case "profile": return <div><button onClick={onBack} className="text-sm /60 hover: mb-6">← Back to Settings</button><div className="max-w-3xl"><BusinessProfile /></div></div>; case "guest_experience": return <div><button onClick={onBack} className="text-sm /60 hover: mb-6">← Back to Settings</button><div className="max-w-3xl"><GuestExperience /></div></div>; case "payments": return <div><button onClick={onBack} className="text-sm /60 hover: mb-6">← Back to Settings</button><div className="max-w-3xl"><RevenueManagement /></div></div>; case "taxes": return <div><button onClick={onBack} className="text-sm /60 hover: mb-6">← Back to Settings</button><TaxSettings /></div>; case "resources": return <StubView title="Scheduling Configuration" description="Define resource types and availability." onBack={onBack} />
      case "team": return <StubView title="Team Settings" description="Manage permissions and time-off." onBack={onBack} />
      case "forms": return <StubView title="Form Templates" description="Configure forms." onBack={onBack} />
      case "terminals": return <StubView title="Payment Terminals" description="Manage physical POS hardware." onBack={onBack} />
      default: return null
    }
  }

  if (activeItem) {
    return (
      <div className="w-full min-h-screen bg-black text-white p-8 md:p-12 animate-in fade-in">
        <div className="max-w-6xl mx-auto">
          {renderContent()}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-black text-white p-8 md:p-12 animate-in fade-in">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold mb-2">Workspace settings</h1>
          <p className="text-white/60 text-[15px]">Manage settings for AdoreU.</p>
        </div>

        <div className="flex bg-white/5 p-1 rounded-full w-fit mb-10">
          {["Settings", "Online presence", "Marketing", "Other"].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab.toLowerCase())}
              className={`px-6 py-2 text-sm font-medium rounded-full transition-colors ${
                activeTab === tab.toLowerCase() ? "bg-white text-black shadow-sm" : "text-white/60 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "settings" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SETTINGS_CARDS.map(card => (
              <Card 
                key={card.id} 
                className="cursor-pointer hover:bg-white/[0.08] transition-colors bg-black border-white/10 rounded-[24px] flex flex-col h-full"
                onClick={() => setActiveItem(card.id)}
              >
                <CardHeader className="flex-1">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 mb-4 text-[#006AFE]">
                    <card.icon className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-lg font-semibold mb-2">{card.title}</CardTitle>
                  <CardDescription className="text-white/60 text-sm leading-relaxed">{card.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}

        {/* Sign Out Action at Bottom of Settings */}
        <div className="mt-20 pt-8 border-t border-white/10 max-w-[200px]">
          <button 
            onClick={onSignOut}
            className="w-full py-2.5 px-4 rounded-full border border-white/10 hover:bg-white transition-colors text-sm font-semibold text-white hover:text-black"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}

