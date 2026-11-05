"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Banknote, ArrowDownRight, ArrowUpRight, ShieldCheck, History, Plus, Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { 
  getCashDrawerStatusAction, 
  recordOpeningFloatAction, 
  recordPettyCashPayoutAction, 
  recordCashDropAction 
} from "../actions/cash-float.actions"
import { cn } from "@/lib/utils"

interface CashDrawerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CashDrawerDialog({ open, onOpenChange }: CashDrawerDialogProps) {
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [drawerData, setDrawerData] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<"status" | "set_float" | "payout" | "drop">("status")

  // Form states
  const [floatAmount, setFloatAmount] = useState("")
  const [floatNote, setFloatNote] = useState("")
  
  const [payoutAmount, setPayoutAmount] = useState("")
  const [payoutCategory, setPayoutCategory] = useState("supplies")
  const [payoutDesc, setPayoutDesc] = useState("")

  const [dropAmount, setDropAmount] = useState("")
  const [dropNote, setDropNote] = useState("")

  const loadStatus = async () => {
    setLoading(true)
    try {
      const res = await getCashDrawerStatusAction()
      if (res.success) {
        setDrawerData(res.data)
        if (!res.data.hasOpeningFloat) {
          setActiveTab("set_float")
        }
      }
    } catch (e: any) {
      toast.error("Failed to load cash drawer status")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      loadStatus()
    }
  }, [open])

  const handleSaveFloat = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = parseFloat(floatAmount)
    if (isNaN(amt) || amt < 0) return toast.error("Please enter a valid amount")

    setSubmitting(true)
    try {
      const res = await recordOpeningFloatAction({ amount: amt, note: floatNote })
      if (res.success) {
        toast.success("Opening cash float saved")
        setFloatAmount("")
        setFloatNote("")
        setActiveTab("status")
        await loadStatus()
      } else {
        toast.error(res.error || "Failed to save float")
      }
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSavePayout = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = parseFloat(payoutAmount)
    if (isNaN(amt) || amt <= 0) return toast.error("Please enter a valid payout amount")
    if (!payoutDesc.trim()) return toast.error("Please provide a description")

    setSubmitting(true)
    try {
      const res = await recordPettyCashPayoutAction({
        amount: amt,
        category: payoutCategory,
        description: payoutDesc
      })
      if (res.success) {
        toast.success("Petty cash payout recorded")
        setPayoutAmount("")
        setPayoutDesc("")
        setActiveTab("status")
        await loadStatus()
      } else {
        toast.error(res.error || "Failed to record payout")
      }
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSaveDrop = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = parseFloat(dropAmount)
    if (isNaN(amt) || amt <= 0) return toast.error("Please enter a valid drop amount")

    setSubmitting(true)
    try {
      const res = await recordCashDropAction({
        amount: amt,
        note: dropNote
      })
      if (res.success) {
        toast.success("Safe drop recorded")
        setDropAmount("")
        setDropNote("")
        setActiveTab("status")
        await loadStatus()
      } else {
        toast.error(res.error || "Failed to record safe drop")
      }
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl bg-adu-background border-adu-border p-6 rounded-[20px] shadow-2xl">
        <DialogHeader className="border-b border-adu-border pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <Banknote className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <DialogTitle className="text-lg font-medium text-adu-text tracking-tight">
                  Cash Register & Float Management
                </DialogTitle>
                <p className="text-xs text-adu-text-secondary">
                  Track starting till float, cash sales, and petty cash expenses
                </p>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-adu-border/60 pb-2">
          <button
            onClick={() => setActiveTab("status")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              activeTab === "status" ? "bg-adu-surface text-adu-text border border-adu-border" : "text-adu-text-secondary hover:text-adu-text"
            )}
          >
            Drawer Status
          </button>
          <button
            onClick={() => setActiveTab("set_float")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              activeTab === "set_float" ? "bg-adu-surface text-adu-text border border-adu-border" : "text-adu-text-secondary hover:text-adu-text"
            )}
          >
            {drawerData?.hasOpeningFloat ? "Adjust Float" : "Set Starting Float"}
          </button>
          <button
            onClick={() => setActiveTab("payout")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              activeTab === "payout" ? "bg-adu-surface text-adu-text border border-adu-border" : "text-adu-text-secondary hover:text-adu-text"
            )}
          >
            Petty Cash Payout
          </button>
          <button
            onClick={() => setActiveTab("drop")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              activeTab === "drop" ? "bg-adu-surface text-adu-text border border-adu-border" : "text-adu-text-secondary hover:text-adu-text"
            )}
          >
            Safe Drop
          </button>
        </div>

        {loading ? (
          <div className="py-12 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-adu-text-muted" />
          </div>
        ) : (
          <div className="py-2">
            {/* Tab: Drawer Status */}
            {activeTab === "status" && (
              <div className="space-y-4">
                {/* Metric Summary Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-[14px] bg-adu-surface border border-adu-border">
                    <span className="text-[11px] text-adu-text-muted uppercase tracking-wider block mb-1">
                      Expected Cash in Till
                    </span>
                    <span className="text-2xl font-bold font-mono text-emerald-400">
                      <CurrencyDisplay amount={drawerData?.expectedCashInDrawer || 0} />
                    </span>
                    <p className="text-[10px] text-adu-text-secondary mt-1">
                      Float + Cash In - Payouts
                    </p>
                  </div>

                  <div className="p-4 rounded-[14px] bg-adu-surface border border-adu-border space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-adu-text-secondary">Opening Float:</span>
                      <span className="font-mono text-adu-text"><CurrencyDisplay amount={drawerData?.openingFloat || 0} /></span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-adu-text-secondary">Cash Sales In:</span>
                      <span className="font-mono text-emerald-400">+<CurrencyDisplay amount={drawerData?.totalCashIn || 0} /></span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-adu-text-secondary">Payouts & Drops:</span>
                      <span className="font-mono text-rose-400">-<CurrencyDisplay amount={drawerData?.totalPayouts || 0} /></span>
                    </div>
                  </div>
                </div>

                {/* History of Drawer Events */}
                <div className="space-y-2">
                  <span className="text-xs font-medium text-adu-text flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-adu-text-muted" /> Today's Drawer Activity
                  </span>
                  <div className="max-h-[200px] overflow-y-auto divide-y divide-adu-border rounded-[12px] border border-adu-border bg-adu-surface">
                    {drawerData?.payouts?.length === 0 && !drawerData?.hasOpeningFloat ? (
                      <div className="p-4 text-center text-xs text-adu-text-secondary">
                        No drawer transactions recorded today yet.
                      </div>
                    ) : (
                      <>
                        {drawerData?.hasOpeningFloat && (
                          <div className="p-3 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <ShieldCheck className="w-4 h-4 text-emerald-400" />
                              <div>
                                <span className="font-medium text-adu-text">Opening Till Float</span>
                                <span className="text-[10px] text-adu-text-muted block">Shift Start Baseline</span>
                              </div>
                            </div>
                            <span className="font-mono font-medium text-emerald-400">
                              <CurrencyDisplay amount={drawerData.openingFloat} />
                            </span>
                          </div>
                        )}
                        {drawerData?.payouts?.map((p: any) => (
                          <div key={p.id} className="p-3 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <ArrowDownRight className="w-4 h-4 text-rose-400" />
                              <div>
                                <span className="font-medium text-adu-text">{p.description || p.category}</span>
                                <span className="text-[10px] text-adu-text-muted block">
                                  {new Date(p.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {p.category}
                                </span>
                              </div>
                            </div>
                            <span className="font-mono font-medium text-rose-400">
                              -<CurrencyDisplay amount={p.amount} />
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Set Opening Float */}
            {activeTab === "set_float" && (
              <form onSubmit={handleSaveFloat} className="space-y-4">
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 leading-relaxed">
                  Enter the starting cash amount present in the cash drawer at the beginning of the shift (e.g. ₹3,000 for making change).
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-adu-text">Starting Float Amount</Label>
                  <Input 
                    type="number"
                    placeholder="₹3000"
                    value={floatAmount}
                    onChange={(e) => setFloatAmount(e.target.value)}
                    className="h-10 bg-adu-surface border-adu-border text-adu-text font-mono"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-adu-text">Notes / Drawer Identifier (Optional)</Label>
                  <Input 
                    placeholder="e.g. Drawer 1 (Front Desk)"
                    value={floatNote}
                    onChange={(e) => setFloatNote(e.target.value)}
                    className="h-10 bg-adu-surface border-adu-border text-adu-text text-xs"
                  />
                </div>
                <Button type="submit" disabled={submitting} className="w-full bg-adu-neon text-white">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Opening Float"}
                </Button>
              </form>
            )}

            {/* Tab: Petty Cash Payout */}
            {activeTab === "payout" && (
              <form onSubmit={handleSavePayout} className="space-y-4">
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 leading-relaxed">
                  Record money taken out of the till for operational expenses (e.g. buying salon milk, staff coffee, cleaning items, urgent courier).
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-adu-text">Payout Amount</Label>
                    <Input 
                      type="number"
                      placeholder="₹200"
                      value={payoutAmount}
                      onChange={(e) => setPayoutAmount(e.target.value)}
                      className="h-10 bg-adu-surface border-adu-border text-adu-text font-mono"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-adu-text">Expense Category</Label>
                    <select
                      value={payoutCategory}
                      onChange={(e) => setPayoutCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-md bg-adu-surface border border-adu-border text-xs text-adu-text"
                    >
                      <option value="supplies">Salon Supplies / Refreshments</option>
                      <option value="laundry">Laundry / Towels</option>
                      <option value="courier">Courier / Delivery</option>
                      <option value="maintenance">Minor Repairs / Maintenance</option>
                      <option value="other">Other Miscellaneous</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-adu-text">Description / Item Detail</Label>
                  <Input 
                    placeholder="e.g. 2L Milk + Nescafe for client beverage bar"
                    value={payoutDesc}
                    onChange={(e) => setPayoutDesc(e.target.value)}
                    className="h-10 bg-adu-surface border-adu-border text-adu-text text-xs"
                    required
                  />
                </div>
                <Button type="submit" disabled={submitting} className="w-full bg-rose-600 text-white hover:bg-rose-700">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Record Payout"}
                </Button>
              </form>
            )}

            {/* Tab: Safe Drop */}
            {activeTab === "drop" && (
              <form onSubmit={handleSaveDrop} className="space-y-4">
                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 leading-relaxed">
                  Record cash transferred from the front-desk register drawer into the locked salon back-office safe to reduce till risk during high-volume hours.
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-adu-text">Safe Drop Amount</Label>
                  <Input 
                    type="number"
                    placeholder="₹5000"
                    value={dropAmount}
                    onChange={(e) => setDropAmount(e.target.value)}
                    className="h-10 bg-adu-surface border-adu-border text-adu-text font-mono"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-adu-text">Drop Note / Envelope Code (Optional)</Label>
                  <Input 
                    placeholder="e.g. Afternoon Drop - Envelope #4"
                    value={dropNote}
                    onChange={(e) => setDropNote(e.target.value)}
                    className="h-10 bg-adu-surface border-adu-border text-adu-text text-xs"
                  />
                </div>
                <Button type="submit" disabled={submitting} className="w-full bg-blue-600 text-white hover:bg-blue-700">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Record Safe Drop"}
                </Button>
              </form>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
