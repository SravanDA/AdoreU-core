// AdoreU — Gift Voucher Management View
// Design: Full voucher management with issue, lookup, and status tracking.
// Fresha parity: Gift card section with create, search, status badges.
// AdoreU enhancement: Clean dark aesthetic, summary cards, inline lookup.

"use client"

import { useState, useEffect, useCallback } from "react"
import { Gift, Search, Plus, X, Copy, Check, AlertTriangle } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { format } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import {
  listGiftVouchersAction,
  createGiftVoucherAction,
  voidGiftVoucherAction,
  lookupVoucherAction,
  type GiftVoucherSummary
} from "@/domains/revenue/actions/gift-voucher.actions"
import { listCustomersAction } from "@/domains/guest/actions/customer.actions"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

function VoucherStatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    purchased: { bg: "bg-adu-positive-muted", text: "text-adu-positive", label: "Active" },
    partially_redeemed: { bg: "bg-adu-sky/10", text: "text-adu-sky", label: "Partially Used" },
    exhausted: { bg: "bg-white/[0.04]", text: "text-adu-text-muted", label: "Exhausted" },
    expired: { bg: "bg-adu-critical-muted", text: "text-adu-critical", label: "Expired" },
  }
  const c = config[status] || config.purchased
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 text-micro font-bold uppercase tracking-widest", c.bg, c.text)}>
      {c.label}
    </span>
  )
}

export function GiftVoucherView() {
  const [vouchers, setVouchers] = useState<GiftVoucherSummary[]>([])
  const [summary, setSummary] = useState<{ totalIssued: number; totalValue: number; totalOutstanding: number; activeCount: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [createOpen, setCreateOpen] = useState(false)
  const [lookupOpen, setLookupOpen] = useState(false)

  // Create form
  const [newValue, setNewValue] = useState("")
  const [newCode, setNewCode] = useState("")
  const [newExpiry, setNewExpiry] = useState("")
  const [creating, setCreating] = useState(false)

  // Lookup
  const [lookupCode, setLookupCode] = useState("")
  const [lookupResult, setLookupResult] = useState<any>(null)
  const [lookupLoading, setLookupLoading] = useState(false)

  // Clipboard
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const fetchVouchers = useCallback(async () => {
    setLoading(true)
    const res = await listGiftVouchersAction({
      status: statusFilter !== "all" ? statusFilter : undefined,
      search: search || undefined
    })
    if (res.success) {
      setVouchers(res.data.vouchers)
      setSummary(res.data.summary)
    }
    setLoading(false)
  }, [statusFilter, search])

  useEffect(() => {
    fetchVouchers()
  }, [fetchVouchers])

  async function handleCreate() {
    const value = Number(newValue)
    if (!value || value <= 0) {
      toast.error("Please enter a valid amount")
      return
    }
    setCreating(true)
    const res = await createGiftVoucherAction({
      value,
      customCode: newCode || undefined,
      expiresAt: newExpiry || undefined
    })
    setCreating(false)
    if (res.success) {
      toast.success(`Voucher ${res.data.code} created`)
      setCreateOpen(false)
      setNewValue("")
      setNewCode("")
      setNewExpiry("")
      fetchVouchers()
    } else {
      toast.error(res.error || "Failed")
    }
  }

  async function handleLookup() {
    if (!lookupCode.trim()) return
    setLookupLoading(true)
    const res = await lookupVoucherAction(lookupCode.trim())
    setLookupLoading(false)
    if (res.success) {
      setLookupResult(res.data)
    } else {
      toast.error("Voucher not found")
      setLookupResult(null)
    }
  }

  async function handleVoid(id: string) {
    const res = await voidGiftVoucherAction(id)
    if (res.success) {
      toast.success("Voucher voided")
      fetchVouchers()
    } else {
      toast.error(res.error || "Failed to void voucher")
    }
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 px-4 md:px-12 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-heading text-white flex items-center gap-3">
            <Gift className="w-5 h-5 text-adu-lavender" />
            Gift Vouchers
          </h1>
          <p className="text-caption text-adu-text-secondary mt-1">Issue, track, and manage gift cards</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setLookupOpen(!lookupOpen)}
            className="flex items-center gap-2 px-4 py-2 text-micro text-adu-text-secondary hover:text-white transition-colors adu-glass"
          >
            <Search className="w-3.5 h-3.5" />
            Lookup
          </Button>
          <Button
            onClick={() => setCreateOpen(!createOpen)}
            className="flex items-center gap-2 px-4 py-2 text-micro font-bold text-black bg-white hover:bg-white/90 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Issue Voucher
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white/[0.02] border border-white/15 p-5">
            <p className="text-micro text-adu-text-muted mb-1">Total Issued</p>
            <p className="text-heading text-white">{summary.totalIssued}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white/[0.02] border border-white/15 p-5">
            <p className="text-micro text-adu-text-muted mb-1">Total Value</p>
            <p className="text-heading text-white"><CurrencyDisplay amount={summary.totalValue} /></p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white/[0.02] border border-white/15 p-5">
            <p className="text-micro text-adu-text-muted mb-1">Outstanding</p>
            <p className="text-heading text-adu-warning"><CurrencyDisplay amount={summary.totalOutstanding} /></p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white/[0.02] border border-white/15 p-5">
            <p className="text-micro text-adu-text-muted mb-1">Active</p>
            <p className="text-heading text-adu-positive">{summary.activeCount}</p>
          </motion.div>
        </div>
      )}

      {/* Lookup Panel */}
      <AnimatePresence>
        {lookupOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="bg-white/[0.02] border border-white/15 p-6">
              <h3 className="text-micro text-adu-text-muted mb-4">Quick Lookup — Check balance or redemption history</h3>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Enter voucher code..."
                  value={lookupCode}
                  onChange={e => setLookupCode(e.target.value.toUpperCase())}
                  onKeyDown={e => e.key === "Enter" && handleLookup()}
                  className="flex-1 max-w-sm h-10 px-4 bg-white/[0.03] border border-white/15 text-caption text-white placeholder:text-adu-text-muted focus:border-white/[0.12] focus:outline-none font-mono uppercase tracking-wider"
                />
                <Button
                  onClick={handleLookup}
                  disabled={lookupLoading}
                  className="px-4 py-2 text-micro font-bold bg-white hover:bg-white/90 transition-colors" > {lookupLoading ? "Looking up..." : "Check"} </Button> </div> {lookupResult && ( <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 bg-white/[0.02] border border-white/15 p-5" > <div className="flex items-center justify-between mb-3"> <div className="flex items-center gap-3"> <span className="text-caption font-mono tracking-wider">{lookupResult.code}</span> <VoucherStatusBadge status={lookupResult.status} />
                    </div>
                    <p className="text-caption text-adu-text-muted">{lookupResult.purchaserName || "No purchaser linked"}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                      <p className="text-micro text-adu-text-muted uppercase tracking-widest mb-1">Original</p>
                      <p className="text-subheading text-white"><CurrencyDisplay amount={lookupResult.initialValue} /></p>
                    </div>
                    <div>
                      <p className="text-micro text-adu-text-muted uppercase tracking-widest mb-1">Remaining</p>
                      <p className="text-subheading text-adu-positive"><CurrencyDisplay amount={lookupResult.remainingValue} /></p>
                    </div>
                    <div>
                      <p className="text-micro text-adu-text-muted uppercase tracking-widest mb-1">Redemptions</p>
                      <p className="text-subheading text-white">{lookupResult.redemptions?.length || 0}</p>
                    </div>
                  </div>
                  {lookupResult.redemptions?.length > 0 && (
                    <div className="border-t border-white/15 pt-3 mt-3">
                      <p className="text-micro text-adu-text-muted uppercase tracking-widest mb-2">Recent Redemptions</p>
                      {lookupResult.redemptions.map((r: any, i: number) => (
                        <div key={i} className="flex items-center justify-between py-1.5">
                          <span className="text-caption text-adu-text-secondary">{format(new Date(r.date), "dd MMM yyyy")}</span>
                          <span className="text-caption text-white"><CurrencyDisplay amount={r.amount} /></span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Panel */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="bg-white/[0.02] border border-white/15 p-6">
              <h3 className="text-micro text-adu-text-muted mb-4">Issue New Voucher</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-micro uppercase tracking-widest text-adu-text-muted block mb-2">Amount *</label>
                  <input
                    type="number"
                    placeholder="1000"
                    value={newValue}
                    onChange={e => setNewValue(e.target.value)}
                    className="w-full h-10 px-4 bg-white/[0.03] border border-white/15 text-caption text-white placeholder:text-adu-text-muted focus:border-white/[0.12] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-micro uppercase tracking-widest text-adu-text-muted block mb-2">Custom Code (optional)</label>
                  <input
                    type="text"
                    placeholder="Auto-generated"
                    value={newCode}
                    onChange={e => setNewCode(e.target.value.toUpperCase())}
                    className="w-full h-10 px-4 bg-white/[0.03] border border-white/15 text-caption text-white placeholder:text-adu-text-muted focus:border-white/[0.12] focus:outline-none font-mono uppercase tracking-wider"
                  />
                </div>
                <div>
                  <label className="text-micro uppercase tracking-widest text-adu-text-muted block mb-2">Expiry (optional)</label>
                  <input
                    type="date"
                    value={newExpiry}
                    onChange={e => setNewExpiry(e.target.value)}
                    className="w-full h-10 px-4 bg-white/[0.03] border border-white/15 text-caption text-white focus:border-white/[0.12] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <Button
                  onClick={handleCreate}
                  disabled={creating || !newValue || isNaN(Number(newValue))}
                  className="px-6 py-2 text-micro font-bold bg-white hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" > {creating ? "Creating..." : "Issue Voucher"} </Button> <Button onClick={() => setCreateOpen(false)} className="px-4 py-2 text-micro text-adu-text-muted transition-colors" > Cancel </Button> </div> </div> </motion.div> )} </AnimatePresence> {/* Filters */} <div className="flex items-center gap-3 mb-4"> <div className="relative flex-1 max-w-sm"> <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
          <input
            type="text"
            placeholder="Search by code or purchaser..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-white/[0.03] border border-white/15 text-caption text-white placeholder:text-adu-text-muted focus:border-white/[0.12] focus:outline-none transition-colors"
          />
        </div>
        <div className="flex items-center gap-0 bg-white/[0.03] border border-white/15">
          {[
            { value: "all", label: "All" },
            { value: "purchased", label: "Active" },
            { value: "partially_redeemed", label: "Partial" },
            { value: "exhausted", label: "Exhausted" },
            { value: "expired", label: "Expired" },
          ].map(opt => (
            <Button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={cn(
                "px-3 py-2 text-micro font-bold uppercase tracking-widest transition-colors",
                statusFilter === opt.value ? "bg-white/[0.08] text-white" : "text-adu-text-muted hover:text-white"
              )}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-14 bg-white/[0.02] animate-pulse" />
            ))}
          </div>
        ) : vouchers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Gift className="w-10 h-10 text-adu-text-muted mb-4" />
            <p className="text-body text-adu-text-muted">No gift vouchers yet</p>
            <p className="text-caption text-adu-text-muted mt-1">Issue your first voucher to get started</p>
            <Button
              onClick={() => setCreateOpen(true)}
              className="mt-4 px-4 py-2 text-micro font-bold text-black bg-white hover:bg-white/90 transition-colors"
            >
              Issue Voucher
            </Button>
          </div>
        ) : (
          <div className="overflow-hidden border border-white/10 rounded-[20px] bg-transparent">
            <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="text-left px-5 py-4 text-micro font-bold uppercase tracking-widest text-adu-text-muted border-r border-white/10 last:border-r-0">Code</th>
                <th className="text-left px-5 py-4 text-micro font-bold uppercase tracking-widest text-adu-text-muted hidden md:table-cell border-r border-white/10 last:border-r-0">Purchaser</th>
                <th className="text-right px-5 py-4 text-micro font-bold uppercase tracking-widest text-adu-text-muted border-r border-white/10 last:border-r-0">Value</th>
                <th className="text-right px-5 py-4 text-micro font-bold uppercase tracking-widest text-adu-text-muted border-r border-white/10 last:border-r-0">Remaining</th>
                <th className="text-center px-5 py-4 text-micro font-bold uppercase tracking-widest text-adu-text-muted border-r border-white/10 last:border-r-0">Status</th>
                <th className="text-right px-5 py-4 text-micro font-bold uppercase tracking-widest text-adu-text-muted hidden lg:table-cell border-r border-white/10 last:border-r-0">Issued</th>
                <th className="text-right px-5 py-4 text-micro font-bold uppercase tracking-widest text-adu-text-muted hidden lg:table-cell border-r border-white/10 last:border-r-0">Expires</th>
                <th className="text-right px-5 py-4 text-micro font-bold uppercase tracking-widest text-adu-text-muted w-20 border-r border-white/10 last:border-r-0"></th>
              </tr>
            </thead>
            <tbody>
              {vouchers.map((v, i) => (
                <motion.tr
                  key={v.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className="border-b border-white/10 last:border-b-0 hover:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-5 py-4 border-r border-white/10 last:border-r-0">
                    <div className="flex items-center gap-2">
                      <span className="text-caption font-mono text-white tracking-wider">{v.code}</span>
                      <Button
                        onClick={() => copyCode(v.code)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-adu-text-muted hover:text-white"
                      >
                        {copiedCode === v.code ? <Check className="w-3 h-3 text-adu-positive" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell border-r border-white/10 last:border-r-0">
                    <span className="text-caption text-adu-text-secondary">{v.purchaserName || "-"}</span>
                  </td>
                  <td className="px-5 py-4 text-right border-r border-white/10 last:border-r-0">
                    <span className="text-caption text-white"><CurrencyDisplay amount={v.initialValue} /></span>
                  </td>
                  <td className="px-5 py-4 text-right border-r border-white/10 last:border-r-0">
                    <span className={cn(
                      "text-caption font-medium",
                      v.remainingValue > 0 ? "text-adu-positive" : "text-adu-text-muted"
                    )}>
                      <CurrencyDisplay amount={v.remainingValue} />
                    </span>
                  </td>
                  <td className="px-5 py-4 text-center border-r border-white/10 last:border-r-0">
                    <VoucherStatusBadge status={v.status} />
                  </td>
                  <td className="px-5 py-4 text-right hidden lg:table-cell border-r border-white/10 last:border-r-0">
                    <span className="text-caption text-adu-text-secondary">{format(new Date(v.createdAt), "dd MMM yyyy")}</span>
                  </td>
                  <td className="px-5 py-4 text-right hidden lg:table-cell border-r border-white/10 last:border-r-0">
                    <span className="text-caption text-adu-text-secondary">
                      {v.expiresAt ? format(new Date(v.expiresAt), "dd MMM yyyy") : "Never"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right border-r border-white/10 last:border-r-0">
                    {(v.status === "purchased" || v.status === "partially_redeemed") && (
                      <Button
                        onClick={() => handleVoid(v.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-micro font-bold uppercase tracking-widest text-adu-critical hover:text-white px-2 py-1"
                      >
                        Void
                      </Button>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  )
}
