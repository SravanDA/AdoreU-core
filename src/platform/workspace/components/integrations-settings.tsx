"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  MessageCircle,
  Phone,
  Mail,
  Calculator,
  Megaphone,
  Calendar,
  ShoppingBag,
  Webhook,
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
  Settings2,
  Unplug,
  Plug,
  ChevronRight,
  Search,
  Star,
  Zap,
  Activity,
  BarChart2,
  Users,
  RefreshCw
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { connectIntegrationAction, disconnectIntegrationAction, getInstalledIntegrationsAction } from "../actions/integrations.actions"

// ─── Integration Catalog ───
// Each entry is a "slot" — the API credentials get filled in later.

type IntegrationStatus = "not_connected" | "connected" | "error" | "coming_soon"

interface IntegrationConfig {
  id: string
  name: string
  description: string
  longDescription: string
  icon: React.ElementType
  category: "communication" | "accounting" | "marketing" | "scheduling" | "commerce" | "developer"
  status: IntegrationStatus
  tier: "free" | "pro" | "enterprise"
  docsUrl?: string
  configFields: ConfigField[]
  features: string[]
}

interface ConfigField {
  key: string
  label: string
  type: "text" | "password" | "oauth" | "select"
  placeholder?: string
  helpText?: string
  options?: { label: string; value: string }[]
}

const INTEGRATIONS: IntegrationConfig[] = [
  {
    id: "whatsapp",
    name: "WhatsApp Business",
    description: "Send booking confirmations, reminders, and promotional campaigns via WhatsApp.",
    longDescription: "Connect the official WhatsApp Business Cloud API to send automated appointment confirmations, 24-hour reminders, follow-ups, and targeted marketing messages. Two-way messaging lets clients reply to confirm, reschedule, or ask questions.",
    icon: MessageCircle,
    category: "communication",
    status: "not_connected",
    tier: "pro",
    docsUrl: "https://developers.facebook.com/docs/whatsapp/cloud-api",
    configFields: [
      { key: "waba_id", label: "Business Account ID", type: "text", placeholder: "e.g. 1234567890", helpText: "Found in Meta Business Suite → WhatsApp Accounts" },
      { key: "phone_number_id", label: "Phone Number ID", type: "text", placeholder: "e.g. 9876543210" },
      { key: "access_token", label: "System User Token", type: "password", placeholder: "Permanent token from Meta Business Settings", helpText: "Use a System User token, not a temporary debug token" },
    ],
    features: [
      "Automated appointment confirmations",
      "24h & 2h reminders",
      "Post-visit thank you messages",
      "Marketing campaign broadcasts",
      "Two-way client messaging",
      "Delivery receipts & read status",
    ],
  },
  {
    id: "twilio_sms",
    name: "SMS (Twilio)",
    description: "Appointment reminders and notifications via SMS for clients without WhatsApp.",
    longDescription: "Twilio SMS provides a reliable fallback channel for appointment reminders and critical notifications. High open rates ensure your clients never miss an appointment. Supports two-way messaging for confirmations.",
    icon: Phone,
    category: "communication",
    status: "not_connected",
    tier: "pro",
    docsUrl: "https://www.twilio.com/docs/sms",
    configFields: [
      { key: "account_sid", label: "Account SID", type: "text", placeholder: "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" },
      { key: "auth_token", label: "Auth Token", type: "password", placeholder: "Your Twilio auth token" },
      { key: "phone_number", label: "Twilio Phone Number", type: "text", placeholder: "+1234567890", helpText: "Must be a Twilio number with SMS capability" },
    ],
    features: [
      "Appointment reminders (24h, 2h)",
      "Booking confirmations",
      "Cancellation notifications",
      "Two-way confirm/cancel replies",
      "99%+ delivery rate",
    ],
  },
  {
    id: "resend_email",
    name: "Email (Resend)",
    description: "Transactional emails — receipts, confirmations, and marketing campaigns.",
    longDescription: "Beautiful, responsive email powered by Resend and React Email templates. Automatically send appointment confirmations, digital receipts, review requests, and targeted marketing campaigns with your salon branding.",
    icon: Mail,
    category: "communication",
    status: "not_connected",
    tier: "free",
    docsUrl: "https://resend.com/docs",
    configFields: [
      { key: "api_key", label: "API Key", type: "password", placeholder: "re_xxxxxxxxxxxx" },
      { key: "from_name", label: "From Name", type: "text", placeholder: "e.g. Glow Salon" },
      { key: "from_email", label: "From Email", type: "text", placeholder: "e.g. hello@glowsalon.com", helpText: "Must be from a verified domain in Resend" },
    ],
    features: [
      "Digital receipts",
      "Appointment confirmations",
      "Review request emails",
      "Marketing campaigns",
      "Custom branded templates",
    ],
  },
  {
    id: "quickbooks",
    name: "QuickBooks Online",
    description: "Auto-sync invoices, payments, and refunds to your QuickBooks account.",
    longDescription: "Eliminate manual bookkeeping. When a sale is completed in AdoreU, the invoice, payment, and tax details are automatically synced to QuickBooks Online. Map your service categories to specific income accounts for clean financial reporting.",
    icon: Calculator,
    category: "accounting",
    status: "not_connected",
    tier: "pro",
    docsUrl: "https://developer.intuit.com/app/developer/qbo/docs/get-started",
    configFields: [
      { key: "oauth", label: "QuickBooks Account", type: "oauth", helpText: "Click Connect to authorize AdoreU to access your QuickBooks Online account" },
    ],
    features: [
      "Auto-sync completed sales",
      "Payment method mapping",
      "Tax code synchronization",
      "Refund & credit memo sync",
      "Daily reconciliation reports",
      "Multi-location support",
    ],
  },
  {
    id: "mailchimp",
    name: "Mailchimp",
    description: "Sync your client list and automate email marketing campaigns.",
    longDescription: "Automatically sync your AdoreU client database to Mailchimp audiences. Clients are tagged by services they've received, enabling targeted campaigns. Automate win-back sequences, birthday offers, and rebooking reminders.",
    icon: Megaphone,
    category: "marketing",
    status: "not_connected",
    tier: "pro",
    docsUrl: "https://mailchimp.com/developer/marketing/",
    configFields: [
      { key: "api_key", label: "API Key", type: "password", placeholder: "xxxxxxxxxxxxxxxx-usXX", helpText: "Found in Mailchimp → Account → Extras → API Keys" },
      { key: "server_prefix", label: "Server Prefix", type: "text", placeholder: "e.g. us19", helpText: "The 'usXX' part at the end of your API key" },
      { key: "audience_id", label: "Audience ID", type: "text", placeholder: "e.g. abc1234def", helpText: "Found in Audience → Settings → Audience name and defaults" },
    ],
    features: [
      "Auto-sync new clients",
      "Service-based tagging",
      "Win-back automations",
      "Birthday campaigns",
      "Visit frequency segments",
      "Event tracking for triggers",
    ],
  },
  {
    id: "google_calendar",
    name: "Google Calendar",
    description: "Two-way calendar sync for staff and clients.",
    longDescription: "Sync AdoreU appointments to your staff's Google Calendar in real-time. Detect scheduling conflicts before they happen. Optionally let clients see available slots through their Google Calendar.",
    icon: Calendar,
    category: "scheduling",
    status: "coming_soon",
    tier: "pro",
    configFields: [
      { key: "oauth", label: "Google Account", type: "oauth", helpText: "Click Connect to authorize Google Calendar access" },
    ],
    features: [
      "Real-time appointment sync",
      "Staff calendar conflict detection",
      "Automatic event creation",
      "Color-coded by service type",
    ],
  },
  {
    id: "google_reviews",
    name: "Google Business Profile",
    description: "Automate review requests and manage your online reputation.",
    longDescription: "After every completed appointment, automatically prompt happy clients to leave a Google review. Monitor your rating and respond to reviews — all from within AdoreU.",
    icon: Star,
    category: "marketing",
    status: "coming_soon",
    tier: "pro",
    configFields: [
      { key: "oauth", label: "Google Account", type: "oauth" },
      { key: "place_id", label: "Google Place ID", type: "text", placeholder: "ChIJ..." },
    ],
    features: [
      "Automated review requests",
      "Review monitoring dashboard",
      "Response templates",
      "Rating trend analytics",
    ],
  },
  {
    id: "shopify",
    name: "Shopify",
    description: "Sell retail products online through your existing Shopify store.",
    longDescription: "Connect your Shopify store to sync product inventory and prices. When a retail product is sold in AdoreU, stock updates automatically in Shopify — and vice versa.",
    icon: ShoppingBag,
    category: "commerce",
    status: "coming_soon",
    tier: "enterprise",
    configFields: [
      { key: "shop_url", label: "Shop URL", type: "text", placeholder: "your-store.myshopify.com" },
      { key: "api_key", label: "API Key", type: "password" },
    ],
    features: [
      "Two-way inventory sync",
      "Price synchronization",
      "Order notifications",
      "Product catalog import",
    ],
  },
  {
    id: "zapier",
    name: "Zapier",
    description: "Connect AdoreU to 6,000+ apps with custom automations.",
    longDescription: "Use Zapier to connect AdoreU events (new booking, completed sale, new client) to any of 6,000+ apps. Build custom workflows without code — push data to Google Sheets, Slack, HubSpot, and more.",
    icon: Zap,
    category: "developer",
    status: "coming_soon",
    tier: "enterprise",
    configFields: [
      { key: "webhook_url", label: "Zapier Webhook URL", type: "text", placeholder: "https://hooks.zapier.com/..." },
    ],
    features: [
      "Connect to 6,000+ apps",
      "No-code workflow builder",
      "Event-driven triggers",
      "Custom data mapping",
    ],
  },
  {
    id: "custom_webhooks",
    name: "Custom Webhooks",
    description: "Push AdoreU events to any external system via HTTP webhooks.",
    longDescription: "For developers: configure outbound webhooks that fire on any AdoreU domain event. Choose which events to broadcast, set custom headers, and monitor delivery status with retry support.",
    icon: Webhook,
    category: "developer",
    status: "not_connected",
    tier: "pro",
    configFields: [
      { key: "endpoint_url", label: "Endpoint URL", type: "text", placeholder: "https://your-server.com/webhook" },
      { key: "secret", label: "Signing Secret", type: "password", placeholder: "Used for HMAC signature verification", helpText: "We'll sign payloads with this secret so you can verify authenticity" },
    ],
    features: [
      "Choose events to broadcast",
      "HMAC signature verification",
      "Automatic retries with backoff",
      "Delivery logs & monitoring",
    ],
  },
]

const CATEGORY_LABELS: Record<string, { label: string; icon: React.ElementType }> = {
  communication: { label: "Communication", icon: MessageCircle },
  accounting: { label: "Accounting", icon: Calculator },
  marketing: { label: "Marketing", icon: Megaphone },
  scheduling: { label: "Scheduling", icon: Calendar },
  commerce: { label: "Commerce", icon: ShoppingBag },
  developer: { label: "Developer", icon: Webhook },
}

const STATUS_CONFIG = {
  connected: { label: "Connected", color: "bg-adu-positive/10 text-adu-positive border-adu-positive/20", icon: CheckCircle2 },
  not_connected: { label: "Not Connected", color: "bg-adu-surface text-adu-text-secondary border-adu-border", icon: Unplug },
  error: { label: "Error", color: "bg-adu-rose/10 text-adu-rose border-adu-rose/20", icon: AlertCircle },
  coming_soon: { label: "Coming Soon", color: "bg-adu-surface text-adu-text-muted border-adu-border", icon: Clock },
}

const TIER_BADGE = {
  free: { label: "Free", color: "text-adu-positive" },
  pro: { label: "Pro", color: "text-adu-neon" },
  enterprise: { label: "Enterprise", color: "text-adu-amber" },
}

// ─── Main Component ───

export function IntegrationsSettings() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [configValues, setConfigValues] = useState<Record<string, Record<string, string>>>({})
  const [connectionStatus, setConnectionStatus] = useState<Record<string, IntegrationStatus>>({})
  const [isLoading, setIsLoading] = useState(true)

  const loadIntegrations = useCallback(async () => {
    setIsLoading(true)
    const res = await getInstalledIntegrationsAction()
    if (res.success && res.data) {
      const dbConfig: Record<string, Record<string, string>> = {}
      const dbStatus: Record<string, IntegrationStatus> = {}
      res.data.forEach((app: any) => {
        dbConfig[app.appId] = app.config || {}
        dbStatus[app.appId] = "connected"
      })
      setConfigValues(dbConfig)
      setConnectionStatus(dbStatus)
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    loadIntegrations()
  }, [loadIntegrations])

  const selected = INTEGRATIONS.find(i => i.id === selectedId)

  const getStatus = (id: string, defaultStatus: IntegrationStatus) =>
    connectionStatus[id] ?? defaultStatus

  const filteredIntegrations = INTEGRATIONS.filter(i => {
    const matchesFilter = filter === "all" || i.category === filter
    const matchesSearch = search === "" || 
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.description.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const groupedIntegrations = Object.entries(CATEGORY_LABELS).reduce((acc, [key, { label }]) => {
    const items = filteredIntegrations.filter(i => i.category === key)
    if (items.length > 0) acc.push({ category: key, label, items })
    return acc
  }, [] as { category: string; label: string; items: IntegrationConfig[] }[])

  const handleSaveConfig = async (integrationId: string) => {
    const config = configValues[integrationId] || {}
    const res = await connectIntegrationAction(integrationId, config)
    if (res.success) {
      setConnectionStatus(prev => ({ ...prev, [integrationId]: "connected" }))
    } else {
      console.error("Failed to connect", !res.success ? res.error : "Unknown")
      setConnectionStatus(prev => ({ ...prev, [integrationId]: "error" }))
    }
  }

  const handleDisconnect = async (integrationId: string) => {
    const res = await disconnectIntegrationAction(integrationId)
    if (res.success) {
      setConnectionStatus(prev => ({ ...prev, [integrationId]: "not_connected" }))
      setConfigValues(prev => {
        const next = { ...prev }
        delete next[integrationId]
        return next
      })
    }
  }

  const updateField = (integrationId: string, key: string, value: string) => {
    setConfigValues(prev => ({
      ...prev,
      [integrationId]: { ...prev[integrationId], [key]: value },
    }))
  }

  // ─── Detail View ───
  if (selected) {
    const status = getStatus(selected.id, selected.status)
    const statusCfg = STATUS_CONFIG[status]
    const tierCfg = TIER_BADGE[selected.tier]
    const isConnected = status === "connected"
    const isSoon = status === "coming_soon"
    const fields = configValues[selected.id] ?? {}

    return (
      <div className="py-12 px-8 md:px-12 max-w-4xl animate-in fade-in slide-in-from-right-4">
        {/* Back Button */}
        <button
          onClick={() => setSelectedId(null)}
          className="flex items-center gap-2 text-sm text-adu-text-secondary hover:text-adu-text transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Integrations
        </button>

        {/* Header */}
        <div className="flex items-start justify-between mb-10">
          <div className="flex items-start gap-5">
            <div className="w-14 h-14 rounded-2xl bg-adu-surface border border-adu-border flex items-center justify-center shrink-0">
              <selected.icon className="w-7 h-7 text-adu-neon" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-semibold text-adu-text">{selected.name}</h2>
                <span className={`text-[9px] uppercase tracking-widest font-semibold px-2 py-0.5 border rounded-full ${statusCfg.color}`}>
                  {statusCfg.label}
                </span>
                <span className={`text-[9px] uppercase tracking-widest font-semibold ${tierCfg.color}`}>
                  {tierCfg.label}
                </span>
              </div>
              <p className="text-[14px] text-adu-text-secondary leading-relaxed max-w-xl">
                {selected.longDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mb-10">
          <h3 className="text-[11px] uppercase tracking-widest font-semibold text-adu-text-muted mb-4">
            What this integration does
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {selected.features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-[13px] text-adu-text-secondary">
                <CheckCircle2 className="w-4 h-4 text-adu-positive shrink-0" />
                {f}
              </div>
            ))}
          </div>
        </div>

        {/* Configuration */}
        {!isSoon && (
          <div className="border border-adu-border rounded-[20px] bg-adu-surface p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[11px] uppercase tracking-widest font-semibold text-adu-text-muted">
                {isConnected ? "Connection Settings" : "Connect"}
              </h3>
              {selected.docsUrl && (
                <a
                  href={selected.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest font-semibold text-adu-text-secondary hover:text-adu-text transition-colors"
                >
                  Documentation
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="flex flex-col gap-5">
              {selected.configFields.map(field => {
                if (field.type === "oauth") {
                  return (
                    <div key={field.key} className="flex flex-col gap-2">
                      <label className="text-[12px] font-medium text-adu-text">{field.label}</label>
                      {field.helpText && (
                        <p className="text-[12px] text-adu-text-secondary">{field.helpText}</p>
                      )}
                      <Button
                        variant="outline"
                        className="w-fit mt-1 rounded-full border-adu-border text-adu-text hover:bg-adu-surface-hover"
                        disabled={isConnected}
                        onClick={() => {
                          // ponytail: OAuth redirect will go here once Intuit/Google credentials exist
                          handleSaveConfig(selected.id)
                        }}
                      >
                        <Plug className="w-4 h-4 mr-2" />
                        {isConnected ? "Connected" : "Connect Account"}
                      </Button>
                    </div>
                  )
                }

                return (
                  <div key={field.key} className="flex flex-col gap-1.5">
                    <label className="text-[12px] font-medium text-adu-text">{field.label}</label>
                    <input
                      type={field.type === "password" ? "password" : "text"}
                      placeholder={field.placeholder}
                      value={fields[field.key] ?? ""}
                      onChange={e => updateField(selected.id, field.key, e.target.value)}
                      disabled={isConnected}
                      className="w-full px-4 py-2.5 text-[13px] bg-adu-background border border-adu-border rounded-xl text-adu-text placeholder:text-adu-text-muted focus:outline-none focus:border-adu-neon/50 transition-colors disabled:opacity-50"
                    />
                    {field.helpText && (
                      <p className="text-[11px] text-adu-text-muted">{field.helpText}</p>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 mt-8 pt-6 border-t border-adu-border">
              {isConnected ? (
                <>
                  <Button
                    variant="outline"
                    className="rounded-full border-adu-border text-adu-text hover:bg-adu-surface-hover"
                    onClick={() => {
                      // ponytail: Test connection handler goes here
                    }}
                  >
                    <Settings2 className="w-4 h-4 mr-2" />
                    Test Connection
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-full border-adu-rose/30 text-adu-rose hover:bg-adu-rose/10"
                    onClick={() => handleDisconnect(selected.id)}
                  >
                    <Unplug className="w-4 h-4 mr-2" />
                    Disconnect
                  </Button>
                </>
              ) : (
                <Button
                  className="rounded-full bg-adu-neon text-white hover:bg-adu-neon/90"
                  onClick={() => handleSaveConfig(selected.id)}
                >
                  <Plug className="w-4 h-4 mr-2" />
                  Save & Connect
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Dummy Dashboard when Connected */}
        {isConnected && !isSoon && (
          <IntegrationDashboard id={selected.id} />
        )}

        {/* Coming Soon Notice */}
        {isSoon && (
          <div className="border border-adu-border rounded-[20px] bg-adu-surface p-8 text-center">
            <Clock className="w-8 h-8 text-adu-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-adu-text mb-2">Coming Soon</h3>
            <p className="text-[13px] text-adu-text-secondary max-w-md mx-auto">
              We're working on this integration. It will be available in a future update.
            </p>
          </div>
        )}
      </div>
    )
  }

  // ─── Marketplace Grid ───
  return (
    <div className="py-12 px-8 md:px-12 max-w-6xl animate-in fade-in">
      {/* Header */}
      <div className="mb-10">
        <h2 className="text-xl font-semibold tracking-tight text-adu-text mb-2">Integrations</h2>
        <p className="text-[14px] text-adu-text-secondary leading-relaxed max-w-2xl">
          Connect the tools your business already uses. Communication, accounting, marketing — all wired into AdoreU's automation engine.
        </p>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-10">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-adu-text-muted" />
          <input
            type="text"
            placeholder="Search integrations..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-[13px] bg-adu-surface border border-adu-border rounded-full text-adu-text placeholder:text-adu-text-muted focus:outline-none focus:border-adu-neon/50 transition-colors"
          />
        </div>

        <div className="flex bg-adu-surface p-1 rounded-full w-fit">
          {[{ key: "all", label: "All" }, ...Object.entries(CATEGORY_LABELS).map(([key, { label }]) => ({ key, label }))].map(({ key, label }) => {
            const isActive = filter === key
            return (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`relative px-4 py-1.5 text-[11px] uppercase tracking-widest font-semibold rounded-full transition-colors ${
                  isActive ? "text-adu-text-inverse" : "text-adu-text-secondary hover:text-adu-text"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="integration-filter-pill"
                    className="absolute inset-0 bg-adu-neon rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Integration Cards by Category */}
      <div className="flex flex-col gap-14">
        {groupedIntegrations.map(({ category, label, items }) => {
          const CategoryIcon = CATEGORY_LABELS[category].icon
          return (
            <div key={category}>
              <div className="flex items-center gap-3 mb-5">
                <CategoryIcon className="w-4 h-4 text-adu-text-muted" />
                <h3 className="text-[11px] uppercase tracking-widest font-semibold text-adu-text-muted">
                  {label}
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map(integration => {
                  const status = getStatus(integration.id, integration.status)
                  const statusCfg = STATUS_CONFIG[status]
                  const StatusIcon = statusCfg.icon
                  const tierCfg = TIER_BADGE[integration.tier]
                  const isSoon = status === "coming_soon"

                  return (
                    <div
                      key={integration.id}
                      onClick={() => !isSoon && setSelectedId(integration.id)}
                      className={`group p-6 bg-adu-surface border border-adu-border rounded-[20px] flex flex-col transition-all ${
                        isSoon ? "opacity-60 cursor-default" : "cursor-pointer hover:border-adu-neon/30 hover:shadow-[0_0_20px_rgba(var(--adu-neon-rgb),0.05)]"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-adu-background border border-adu-border flex items-center justify-center">
                          <integration.icon className="w-5 h-5 text-adu-neon" />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] uppercase tracking-widest font-semibold ${tierCfg.color}`}>
                            {tierCfg.label}
                          </span>
                        </div>
                      </div>

                      <h4 className="text-[14px] font-semibold text-adu-text mb-1.5">{integration.name}</h4>
                      <p className="text-[12px] text-adu-text-secondary leading-relaxed flex-1 mb-5">
                        {integration.description}
                      </p>

                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-adu-border/50">
                        <div className="flex items-center gap-1.5">
                          <StatusIcon className={`w-3.5 h-3.5 ${
                            status === "connected" ? "text-adu-positive" :
                            status === "error" ? "text-adu-rose" :
                            "text-adu-text-muted"
                          }`} />
                          <span className="text-[10px] uppercase tracking-widest font-semibold text-adu-text-muted">
                            {statusCfg.label}
                          </span>
                        </div>
                        {!isSoon && (
                          <ChevronRight className="w-4 h-4 text-adu-text-muted group-hover:text-adu-text transition-colors" />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {filteredIntegrations.length === 0 && (
        <div className="text-center py-20">
          <Search className="w-8 h-8 text-adu-text-muted mx-auto mb-4" />
          <p className="text-[14px] text-adu-text-secondary">No integrations match your search.</p>
        </div>
      )}
    </div>
  )
}

function IntegrationDashboard({ id }: { id: string }) {
  const stats = getDummyStats(id)
  
  return (
    <div className="mt-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-[14px] font-semibold text-adu-text">Dashboard & Activity</h3>
        <span className="text-[11px] font-medium text-adu-text-secondary flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-adu-positive opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-adu-positive"></span>
          </span>
          Live Sync Active
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {stats.metrics.map((m, i) => (
          <div key={i} className="p-5 border border-adu-border rounded-[20px] bg-adu-surface flex flex-col justify-between">
            <h4 className="text-[10px] uppercase tracking-widest font-semibold text-adu-text-muted mb-3">{m.label}</h4>
            <div>
              <div className="text-2xl font-semibold text-adu-text mb-1">{m.value}</div>
              <p className="text-[12px] text-adu-text-secondary">{m.trend}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="border border-adu-border rounded-[20px] bg-adu-surface overflow-hidden">
        <div className="px-6 py-4 border-b border-adu-border flex items-center gap-2">
          <Activity className="w-4 h-4 text-adu-text-muted" />
          <h4 className="text-[12px] font-semibold text-adu-text">Recent Sync Activity</h4>
        </div>
        <div className="divide-y divide-adu-border">
          {stats.logs.map((log, i) => (
            <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-adu-background/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${log.status === 'success' ? 'bg-adu-positive' : 'bg-adu-rose'}`} />
                <span className="text-[13px] text-adu-text">{log.message}</span>
              </div>
              <span className="text-[12px] text-adu-text-muted">{log.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function getDummyStats(id: string) {
  if (id === "whatsapp" || id === "twilio_sms" || id === "resend_email") {
    return {
      metrics: [
        { label: "Messages Sent", value: "1,248", trend: "+12% this week" },
        { label: "Delivery Rate", value: "99.8%", trend: "Optimal health" },
        { label: "Replies", value: "342", trend: "Mostly confirmations" }
      ],
      logs: [
        { status: "success", message: "Sent appointment reminder to Jane Doe", time: "2 mins ago" },
        { status: "success", message: "Sent booking confirmation to Mark Smith", time: "15 mins ago" },
        { status: "success", message: "Received confirmation reply from Alex T.", time: "1 hour ago" },
      ]
    }
  }
  if (id === "quickbooks") {
    return {
      metrics: [
        { label: "Invoices Synced", value: "142", trend: "This month" },
        { label: "Failed Syncs", value: "0", trend: "All clear" },
        { label: "Total Value", value: "$12,450", trend: "Accurately mapped" }
      ],
      logs: [
        { status: "success", message: "Synced Invoice #INV-1042", time: "10 mins ago" },
        { status: "success", message: "Synced Refund for Receipt #RC-882", time: "2 hours ago" },
        { status: "success", message: "Daily Reconciliation Batch", time: "Yesterday, 11:59 PM" },
      ]
    }
  }
  if (id === "mailchimp") {
    return {
      metrics: [
        { label: "Subscribers", value: "4,592", trend: "+42 this week" },
        { label: "Active Tags", value: "18", trend: "Based on services" },
        { label: "Open Rate", value: "34.2%", trend: "Above industry avg" }
      ],
      logs: [
        { status: "success", message: "Synced 5 new clients to Audience", time: "1 hour ago" },
        { status: "success", message: "Updated tags for 'Color Treatment'", time: "4 hours ago" },
        { status: "success", message: "Triggered 'Win-back' automation", time: "1 day ago" },
      ]
    }
  }
  // Default for webhooks / others
  return {
    metrics: [
      { label: "Events Fired", value: "8,921", trend: "Last 30 days" },
      { label: "Success Rate", value: "100%", trend: "No failed deliveries" },
      { label: "Avg Latency", value: "124ms", trend: "Healthy response" }
    ],
    logs: [
      { status: "success", message: "appointment.created event sent", time: "Just now" },
      { status: "success", message: "checkout.completed event sent", time: "5 mins ago" },
      { status: "success", message: "client.updated event sent", time: "22 mins ago" },
    ]
  }
}
