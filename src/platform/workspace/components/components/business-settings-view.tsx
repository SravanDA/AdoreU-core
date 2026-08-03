"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { 
  Building2, CalendarDays, Tag, Smile, CreditCard, Users, FileText, Smartphone, Sparkles, Percent, Shield, Link2
} from "lucide-react"

import { BusinessProfile } from "@/platform/workspace/components/business-profile"
import { GuestExperience } from "@/platform/workspace/components/guest-experience"
import { RevenueManagement } from "@/platform/workspace/components/revenue-management"
import { Extensions } from "@/platform/workspace/components/extensions"
import { WorkspacePreferences } from "@/platform/workspace/components/workspace-preferences"
import { ReceiptsPrintingSettings } from "./receipts-printing-settings"
import { DigitalPassesSettings } from "../digital-passes-settings"
import { EmptyState } from "@/components/ui/empty-state"
import { TaxSettings } from "@/platform/workspace/components/tax-settings"
import { DiscountSettings } from "@/platform/workspace/components/discount-settings"
import { SchedulingSettings } from "@/platform/workspace/components/scheduling-settings"
import { TeamSettings } from "@/platform/workspace/components/team-settings"
import { LoyaltySettings } from "@/domains/loyalty/components/loyalty-settings"
import { IntegrationsSettings } from "@/platform/workspace/components/integrations-settings"
import { PremiumAddonsSettings } from "@/platform/workspace/components/premium-addons-settings"
import { SystemSettings } from "@/platform/workspace/components/system-settings"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

import { FormBuilderView } from "@/domains/guest/components/form-builder-view"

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
  { id: "taxes", title: "Tax Settings", desc: "Configure global tax rules, service-specific overrides, and retail tax brackets.", icon: Percent },
  { id: "guest_experience", title: "Clients", desc: "Customize client sources and manage client tags.", icon: Smile },
  { id: "payments", title: "Billing", desc: "Manage AdoreU invoices, text messages, add-ons and billing.", icon: CreditCard },
  { id: "loyalty", title: "Loyalty & Rewards", desc: "Configure tier-based points, referrals, and multipliers.", icon: Tag },
  { id: "premium", title: "Add-on Store", desc: "Browse and enable premium extensions like Smart Cart.", icon: Sparkles },
  { id: "team", title: "Team", desc: "Manage permissions, compensation and time-off.", icon: Users },
  { id: "system", title: "System Settings", desc: "Security, privacy, and app-level configurations.", icon: Shield },
  { id: "preferences", title: "Preferences", desc: "Appearance, theme, and display preferences.", icon: Tag },
  { id: "passes", title: "Digital Passes", desc: "Manage card designs for memberships, gift vouchers, and packages.", icon: CreditCard },
  { id: "forms", title: "Forms", desc: "Configure templates for client forms.", icon: FileText },
  { id: "terminals", title: "Payments", desc: "Configure payment methods, terminals.", icon: Smartphone },
  { id: "integrations", title: "Integrations", desc: "Connect WhatsApp, SMS, QuickBooks, Mailchimp and more.", icon: Link2 },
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
      case "profile": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><div className="max-w-3xl"><BusinessProfile /></div></div>;
      case "guest_experience": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><div className="max-w-3xl"><GuestExperience /></div></div>;
      case "payments": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><div className="max-w-3xl"><RevenueManagement /></div></div>;
      case "taxes": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><TaxSettings /></div>;
      case "resources": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><SchedulingSettings /></div>;
      case "loyalty": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><LoyaltySettings /></div>;
      case "premium": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><PremiumAddonsSettings /></div>;
      case "team": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><TeamSettings /></div>;
      case "system": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><SystemSettings /></div>;
      case "preferences": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><WorkspacePreferences /></div>;
      case "passes": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><DigitalPassesSettings /></div>;
      case "forms": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><FormBuilderView /></div>;
      case "terminals": return <StubView title="Payment Terminals" description="Hardware terminal integrations are coming soon." onBack={onBack} />
      case "integrations": return <div><button onClick={onBack} className="text-sm text-adu-text-secondary hover:text-adu-text mb-6">← Back to Settings</button><IntegrationsSettings /></div>
      default: return null
    }
  }

  if (activeItem) {
    return (
      <div className="w-full min-h-screen bg-adu-background text-adu-text p-8 md:p-12 animate-in fade-in">
        <div className="max-w-6xl mx-auto">
          {renderContent()}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-adu-background text-adu-text p-8 md:p-12 animate-in fade-in">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold mb-2">Workspace settings</h1>
          <p className="text-adu-text-secondary text-[15px]">Manage settings for AdoreU.</p>
        </div>

        <div className="flex bg-adu-surface p-1 rounded-full w-fit mb-10 relative">
          {["Settings", "Online presence", "Marketing", "Other"].map(tab => {
            const isActive = activeTab === tab.toLowerCase()
            return (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`relative px-6 py-2 text-sm font-medium rounded-full transition-colors ${
                  isActive ? "text-adu-text-inverse" : "text-adu-text-secondary hover:text-adu-text"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="settings-active-tab"
                    className="absolute inset-0 bg-adu-neon text-white border-transparent  rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            )
          })}
        </div>

        {activeTab === "settings" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SETTINGS_CARDS.map(card => (
              <Card 
                key={card.id} 
                className="cursor-pointer hover:bg-adu-surface-hover transition-colors bg-adu-background border-adu-border rounded-[24px] flex flex-col h-full"
                onClick={() => setActiveItem(card.id)}
              >
                <CardHeader className="flex-1">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-adu-surface mb-4 text-adu-neon">
                    <card.icon className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-lg font-semibold mb-2">{card.title}</CardTitle>
                  <CardDescription className="text-adu-text-secondary text-sm leading-relaxed">{card.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}

        {/* Sign Out Action at Bottom of Settings */}
        <div className="mt-20 pt-8 border-t border-adu-border max-w-[200px]">
          <button 
            onClick={onSignOut}
            className="w-full py-2.5 px-4 rounded-full border border-adu-border hover:bg-adu-neon text-white border-transparent transition-colors text-sm font-semibold text-adu-text hover:text-adu-text-inverse"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}

