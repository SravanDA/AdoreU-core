"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { CreditCard, MessageCircle, Calculator, Megaphone, Link2, Zap, CheckCircle2 } from "lucide-react"
import { getWorkspaceSettingsAction, toggleExtensionAction } from "../actions/workspace.actions"

const CATEGORIES = [
  {
    title: "Payments",
    icon: CreditCard,
    items: [
      { id: "terminal_integration", name: "Terminal Integration", desc: "Seamlessly connect physical payment terminals to your workspace.", status: "added" },
      { id: "online_deposits", name: "Online Deposits", desc: "Secure upfront commitments during the online booking flow.", status: "available" }
    ]
  },
  {
    title: "Messaging",
    icon: MessageCircle,
    items: [
      { id: "whatsapp_business", name: "WhatsApp Business", desc: "Engage guests on their preferred communication channel.", status: "available" }
    ]
  },
  {
    title: "Accounting",
    icon: Calculator,
    items: [
      { id: "quickbooks", name: "QuickBooks", desc: "Synchronize daily revenue and invoices automatically.", status: "available" }
    ]
  },
  {
    title: "Marketing",
    icon: Megaphone,
    items: [
      { id: "campaign_intelligence", name: "Campaign Intelligence", desc: "Audience-driven outreach based on guest behavior.", status: "added" }
    ]
  },
  {
    title: "Integrations",
    icon: Link2,
    items: [
      { id: "custom_webhooks", name: "Custom Webhooks", desc: "Broadcast workspace events to external systems.", status: "available" }
    ]
  },
  {
    title: "Advanced Capabilities",
    icon: Zap,
    items: [
      { id: "executive_assistant", name: "Executive Assistant", desc: "Your autonomous business operator that detects risks.", status: "coming_soon" },
      { id: "journey_intelligence", name: "Journey Intelligence", desc: "Turn transactional appointments into long-term transformations.", status: "added" }
    ]
  }
]

export function Extensions() {
  const [addedIds, setAddedIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const res = await getWorkspaceSettingsAction()
      if (res.success) {
        setAddedIds(res.data.extensions as string[])
      }
      setLoading(false)
    }
    load()
  }, [])

  const handleToggle = async (id: string, currentlyAdded: boolean) => {
    setTogglingId(id)
    const res = await toggleExtensionAction({ extensionId: id, enabled: !currentlyAdded })
    if (res.success) {
      setAddedIds(res.data as string[])
    }
    setTogglingId(null)
  }

  if (loading) {
    return <div className="py-12 px-8 flex items-center justify-center text-adu-text-secondary text-[12px] uppercase tracking-widest font-semibold">Loading Extensions...</div>
  }

  const hasExtensions = true

  if (!hasExtensions) {
    return (
      <div className="py-20 px-8 max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[500px]">
        <h2 className="text-2xl font-light text-adu-text mb-2 tracking-tight">Extensions</h2>
        <EmptyState
          heading="Add capabilities as your business evolves."
          body="Connect tools, services, and advanced capabilities that fit the way your business operates."
          action={{
            label: "Explore Extensions",
            onClick: () => {}
          }}
        />
      </div>
    )
  }

  return (
    <div className="py-12 px-8 md:px-12 max-w-6xl">
      <div className="mb-16 max-w-2xl">
        <h2 className="text-xl font-semibold tracking-tight text-adu-text mb-4">Extend what is possible.</h2>
        <p className="text-[14px] text-adu-text-secondary leading-relaxed">
          Connect tools, services, and advanced capabilities that fit the way your business operates.
        </p>
      </div>

      <div className="flex flex-col gap-16">
        {CATEGORIES.map((category, idx) => (
          <div key={idx} className="flex flex-col md:flex-row gap-8 md:gap-16">
            <div className="w-48 max-md:w-full shrink-0 pt-1 flex items-center gap-3">
              <category.icon className="w-4 h-4 text-adu-text-muted" />
              <h3 className="text-[11px] uppercase tracking-widest font-semibold text-adu-text-muted">
                {category.title}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
              {category.items.map((item, i) => {
                const isAdded = addedIds.includes(item.id)
                const isWaitlist = item.status === "coming_soon"
                
                return (
                  <div key={i} className="group p-6 bg-adu-surface border border-adu-border rounded-[20px] flex flex-col h-full hover:border-adu-border transition-colors">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="text-[14px] font-medium text-adu-text">{item.name}</h4>
                      <span className={`text-[9px] uppercase tracking-widest font-semibold px-2 py-1 ${
                        isAdded ? "bg-adu-positive/10 text-adu-positive border border-adu-positive/20" : 
                        isWaitlist ? "bg-transparent text-adu-text-muted border border-adu-border" : 
                        "bg-adu-surface text-adu-text border border-adu-border"
                      }`}>
                        {isAdded ? "Added" : isWaitlist ? "Waitlist" : "Available"}
                      </span>
                    </div>
                    <p className="text-[13px] text-adu-text-secondary leading-relaxed flex-1 mb-8">
                      {item.desc}
                    </p>
                    
                    <div className="mt-auto">
                      {isWaitlist ? (
                        <button className="text-[11px] uppercase tracking-widest font-semibold text-adu-text-muted cursor-not-allowed">
                          Coming Soon
                        </button>
                      ) : isAdded ? (
                        <div className="flex items-center justify-between">
                          <button className="text-[11px] uppercase tracking-widest font-semibold hover:/70 transition-colors">
                            Preferences
                          </button>
                          <button 
                            onClick={() => handleToggle(item.id, true)}
                            disabled={togglingId === item.id}
                            className="text-[11px] uppercase tracking-widest font-semibold text-adu-text/30 hover:text-adu-rose transition-colors"
                          >
                            {togglingId === item.id ? "..." : "Remove"}
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => handleToggle(item.id, false)}
                          disabled={togglingId === item.id}
                          className="text-[11px] uppercase tracking-widest font-semibold text-adu-text bg-adu-surface hover:bg-adu-surface-hover px-4 py-2 border border-adu-border transition-colors rounded-[20px] w-full"
                        >
                          {togglingId === item.id ? "Adding..." : "Add Capability"}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
