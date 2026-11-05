"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { 
  Sparkles, 
  Send, 
  Phone, 
  CalendarPlus, 
  Clock, 
  AlertTriangle, 
  Search, 
  CheckCircle2, 
  TrendingUp,
  MessageCircle,
  Copy,
  Loader2,
  Users
} from "lucide-react"
import { toast } from "sonner"
import { getOverdueRecallClientsAction } from "../actions/rebooking.actions"
import type { OverdueClientRecall } from "../services/rebooking.service"
import { format } from "date-fns"

interface ClientRecallSentinelDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBookClient?: (client: OverdueClientRecall) => void
}

export function ClientRecallSentinelDialog({
  open,
  onOpenChange,
  onBookClient
}: ClientRecallSentinelDialogProps) {
  const [clients, setClients] = useState<OverdueClientRecall[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterTier, setFilterTier] = useState<"all" | "high_risk" | "vip">("all")

  const loadClients = async () => {
    setLoading(true)
    try {
      const res = await getOverdueRecallClientsAction(7)
      if (res.success && res.data) {
        setClients(res.data as OverdueClientRecall[])
      }
    } catch (err) {
      console.error("Failed to load recall clients", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      loadClients()
    }
  }, [open])

  // Filter clients
  const filtered = clients.filter(c => {
    if (filterTier === "high_risk" && c.daysOverdue < 21) return false
    if (filterTier === "vip" && c.lifetimeValue < 5000) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      return (
        c.customerName.toLowerCase().includes(q) ||
        (c.customerPhone && c.customerPhone.includes(q)) ||
        c.lastServiceName.toLowerCase().includes(q) ||
        c.preferredStaffName.toLowerCase().includes(q)
      )
    }
    return true
  })

  // Summary Metrics
  const totalOverdueCount = clients.length
  const totalAtRiskLtv = clients.reduce((sum, c) => sum + c.lifetimeValue, 0)
  const estimatedRecoverable = totalOverdueCount * 850 // Average salon ticket size benchmark

  const handleSendWhatsApp = (client: OverdueClientRecall) => {
    if (client.whatsAppLink) {
      window.open(client.whatsAppLink, "_blank")
      toast.success(`WhatsApp opened for ${client.customerName}`)
    } else {
      navigator.clipboard.writeText(client.whatsAppText)
      toast.success("Recall message copied to clipboard (No phone on file)")
    }
  }

  const handleCopyMessage = (client: OverdueClientRecall) => {
    navigator.clipboard.writeText(client.whatsAppText)
    toast.success("Personalized recall message copied!")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] bg-adu-background border-adu-border p-0 rounded-[24px] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-adu-border bg-adu-surface space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <DialogTitle className="text-lg font-medium text-adu-text tracking-tight flex items-center gap-2">
                  Client Recall & Winback Sentinel
                  <span className="text-xs font-normal text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    Zero-Cost WhatsApp
                  </span>
                </DialogTitle>
                <p className="text-xs text-adu-text-secondary">
                  Recover regular clients whose visit interval has lapsed without a future booking.
                </p>
              </div>
            </div>
          </div>

          {/* Key Metrics Bar */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-adu-background border border-adu-border">
              <span className="text-[11px] text-adu-text-muted">Overdue Clients</span>
              <div className="text-lg font-semibold text-adu-text flex items-center gap-1.5">
                <Users className="w-4 h-4 text-purple-400" />
                {totalOverdueCount}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-adu-background border border-adu-border">
              <span className="text-[11px] text-adu-text-muted">At-Risk LTV</span>
              <div className="text-lg font-semibold text-rose-400">
                <CurrencyDisplay amount={totalAtRiskLtv} />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-adu-background border border-adu-border">
              <span className="text-[11px] text-adu-text-muted">Recoverable Revenue</span>
              <div className="text-lg font-semibold text-emerald-400">
                <CurrencyDisplay amount={estimatedRecoverable} />
              </div>
            </div>
          </div>

          {/* Search & Filter Tiers */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-adu-text-muted" />
              <Input
                placeholder="Search by client, phone, service, or staff..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 pl-8 text-xs bg-adu-background border-adu-border text-adu-text rounded-lg"
              />
            </div>

            <div className="flex items-center gap-1 bg-adu-background p-1 rounded-lg border border-adu-border text-xs">
              <button
                type="button"
                onClick={() => setFilterTier("all")}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  filterTier === "all" ? "bg-adu-surface text-adu-text font-medium" : "text-adu-text-muted hover:text-adu-text"
                }`}
              >
                All ({clients.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterTier("high_risk")}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  filterTier === "high_risk" ? "bg-adu-surface text-rose-400 font-medium" : "text-adu-text-muted hover:text-adu-text"
                }`}
              >
                21+ Days Overdue
              </button>
              <button
                type="button"
                onClick={() => setFilterTier("vip")}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  filterTier === "vip" ? "bg-adu-surface text-purple-400 font-medium" : "text-adu-text-muted hover:text-adu-text"
                }`}
              >
                VIP Clients
              </button>
            </div>
          </div>
        </div>

        {/* Client Recall List */}
        <div className="flex-1 p-6 overflow-y-auto space-y-3">
          {loading ? (
            <div className="py-16 text-center text-adu-text-muted space-y-2">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-purple-400" />
              <p className="text-xs">Analyzing visit rhythms and calculating recall opportunities...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-adu-text-muted space-y-2 border border-dashed border-adu-border rounded-xl">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="text-sm font-medium text-adu-text">All clients are on track!</p>
              <p className="text-xs text-adu-text-secondary">
                No clients are currently overdue for their regular repeat appointments.
              </p>
            </div>
          ) : (
            filtered.map((client) => {
              const initials = client.customerName
                ? client.customerName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
                : "G"

              return (
                <div
                  key={client.customerId}
                  className="p-4 rounded-xl bg-adu-surface border border-adu-border hover:border-adu-border/80 transition-colors flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar className="w-10 h-10 border border-border/60 shrink-0">
                      <AvatarImage src={client.avatarUrl || undefined} />
                      <AvatarFallback className="text-xs font-semibold bg-muted text-foreground">
                        {initials}
                      </AvatarFallback>
                    </Avatar>

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-foreground truncate">
                          {client.customerName}
                        </span>
                        {client.lifetimeValue > 5000 && (
                          <span className="text-[10px] font-mono font-medium text-amber-300 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                            VIP
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-rose-400 font-medium bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                          {client.daysOverdue}d overdue
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-adu-text-secondary truncate">
                        <span>Last: <strong className="text-adu-text font-normal">{client.lastServiceName}</strong></span>
                        <span>•</span>
                        <span>Stylist: {client.preferredStaffName}</span>
                        <span>•</span>
                        <span>Last visit: {format(new Date(client.lastVisitDate), "dd MMM yyyy")} ({client.daysSinceLastVisit}d ago)</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyMessage(client)}
                      title="Copy recall text"
                      className="h-8 px-2.5 text-xs text-adu-text-secondary hover:text-adu-text border-adu-border"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleSendWhatsApp(client)}
                      className="h-8 px-3 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-medium flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      1-Click WhatsApp
                    </Button>

                    {onBookClient && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          onBookClient(client)
                          onOpenChange(false)
                        }}
                        className="h-8 px-3 text-xs bg-adu-neon text-white font-medium flex items-center gap-1.5"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        Book Next
                      </Button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-adu-border bg-adu-surface flex items-center justify-between text-xs text-adu-text-muted">
          <span>
            Showing {filtered.length} of {clients.length} overdue client opportunities
          </span>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="h-8 text-xs">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
