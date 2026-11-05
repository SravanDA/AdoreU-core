"use client"

import { useState, useEffect } from "react"
import { Check, CheckCircle2, ChevronRight, Calculator, CreditCard, DollarSign, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { cn } from "@/lib/utils"
import { previewDailySettlement, closeOutDay } from "../actions/settlement.actions"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export function EndOfDayClose() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [summary, setSummary] = useState<any>(null)
  const [cashCounted, setCashCounted] = useState<string>("")
  const [note, setNote] = useState("")
  const router = useRouter()

  useEffect(() => {
    async function fetchSettlement() {
      try {
        const today = new Date().toISOString()
        const res = await previewDailySettlement(today)
        if (res.success) {
          setSummary(res.data)
          setCashCounted(res.data.expectedCash.toString())
        } else {
          console.error("Failed to load settlement", res.error)
        }
      } catch (err) {
        console.error("Failed to load settlement", err)
      } finally {
        setLoading(false)
      }
    }
    fetchSettlement()
  }, [])

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-6 h-6 animate-spin text-adu-text-muted" />
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12">
        <p className="text-adu-text-secondary">Failed to load settlement data.</p>
      </div>
    )
  }

  const variance = Number(cashCounted) - summary.expectedCash

  const handleNext = () => setStep(s => Math.min(s + 1, 4))
  const handleBack = () => setStep(s => Math.max(s - 1, 1))

  const handleCloseDay = async () => {
    setSubmitting(true)
    try {
      const today = new Date().toISOString()
      const res = await closeOutDay(today, Number(cashCounted), note)
      if (res.success) {
        toast.success("Day closed successfully")
        router.push("/sales")
      } else {
        toast.error(res.error || "Failed to close day")
        setSubmitting(false)
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to close day")
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="text-lg tracking-tight font-medium text-adu-text tracking-tight mb-2">End-of-Day Close</h1>
        <p className="text-subheading text-adu-text-secondary">Ensure all financial records are balanced before ending the business day.</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-between mb-10 relative">
        <div className="absolute top-1/2 left-0 w-full h-px bg-adu-surface0 -z-10" />
        {[1, 2, 3, 4].map((s, i) => {
          const labels = ["Appointments", "Cash Count", "Card & Tips", "Close Report"]
          const isActive = step === s
          const isCompleted = step > s
          return (
            <div key={s} className="flex flex-col items-center">
              <div className={cn(
                "w-5 h-5 rounded-full flex items-center justify-center text-caption2 font-medium border transition-colors bg-adu-background",
                isActive ? "border-adu-accent text-adu-accent/70" :
                isCompleted ? "border-adu-success text-adu-success" : "border-adu-border text-adu-text/30"
              )}>
                {isCompleted ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className={cn(
                "text-micro uppercase tracking-tight mt-3 absolute -bottom-6 whitespace-nowrap",
                isActive ? "text-adu-accent/70 font-medium" : isCompleted ? "text-adu-success" : "text-adu-text/30"
              )}>
                {labels[i]}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-16 bg-adu-surface border border-adu-border rounded-[12px] p-8 ">
        
        {/* STEP 1: APPOINTMENTS */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-subtitle1 font-medium text-adu-text mb-6">Verify Appointments</h2>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-adu-background border border-adu-border rounded-[16px] p-5">
                <p className="text-micro font-medium text-adu-text-muted uppercase tracking-tight mb-2">Total</p>
                <p className="text-xl tracking-tight font-light text-adu-text">{summary.totalAppointments}</p>
              </div>
              <div className="bg-adu-background border border-adu-success/20 rounded-[16px] p-5">
                <p className="text-micro font-medium text-adu-success/70/50 uppercase tracking-tight mb-2">Completed</p>
                <p className="text-xl tracking-tight font-light text-adu-success/70">{summary.totalAppointments}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-adu-success/5 border border-adu-success/10 rounded-[16px]">
              <CheckCircle2 className="w-5 h-5 text-adu-success" />
              <p className="text-body text-adu-success/70 font-medium">All appointments have been completed or marked. No pending checkouts.</p>
            </div>
          </div>
        )}

        {/* STEP 2: CASH COUNT */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-subtitle1 font-medium text-adu-text mb-6">Cash Drawer Reconciliation</h2>
            
            <div className="grid grid-cols-2 gap-6 mb-4">
              <div className="bg-adu-background border border-adu-border rounded-[16px] p-6 flex flex-col justify-center">
                <p className="text-micro font-medium text-adu-text-muted uppercase tracking-tight mb-2">System Expected Cash</p>
                <CurrencyDisplay amount={summary.expectedCash} className="text-2xl font-semibold font-mono text-emerald-400" />
                <div className="mt-3 pt-3 border-t border-adu-border/60 text-xs space-y-1 text-adu-text-secondary">
                  <div className="flex justify-between">
                    <span>Starting Till Float:</span>
                    <span className="font-mono text-adu-text"><CurrencyDisplay amount={summary.openingFloat || 0} /></span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cash Sales Collected:</span>
                    <span className="font-mono text-emerald-400">+<CurrencyDisplay amount={summary.totalCashIn || 0} /></span>
                  </div>
                  <div className="flex justify-between">
                    <span>Petty Cash / Payouts:</span>
                    <span className="font-mono text-rose-400">-<CurrencyDisplay amount={summary.totalExpenses || 0} /></span>
                  </div>
                </div>
              </div>
              
              <div className="bg-adu-background border border-adu-accent/30 rounded-[16px] p-6 relative flex flex-col justify-between">
                <div>
                  <p className="text-micro font-medium text-adu-accent/70 uppercase tracking-tight mb-2">Actual Cash Counted</p>
                  <p className="text-xs text-adu-text-secondary mb-3">Count all physical currency bills and coins currently in the till.</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xl tracking-tight font-light text-adu-text">₹</span>
                    <input 
                      type="number"
                      value={cashCounted}
                      onChange={(e) => setCashCounted(e.target.value)}
                      className="w-full bg-transparent text-2xl font-semibold font-mono text-adu-text outline-none border-b border-adu-border focus:border-adu-accent transition-colors py-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            {variance !== 0 && (
              <div className={cn(
                "p-4 rounded-[16px] border flex items-start gap-3",
                variance < 0 ? "bg-adu-critical/5 border-adu-critical/20" : "bg-adu-warning/5 border-adu-warning/20"
              )}>
                <Calculator className={cn("w-5 h-5 mt-0.5", variance < 0 ? "text-adu-critical/70" : "text-adu-warning/70")} />
                <div>
                  <p className={cn("text-body font-medium", variance < 0 ? "text-adu-critical/70" : "text-adu-warning/70")}>
                    Cash Drawer {variance < 0 ? "Shortage" : "Overage"}: <CurrencyDisplay amount={Math.abs(variance)} />
                  </p>
                  <p className="text-caption text-adu-text-secondary mt-1">
                    This variance will be recorded in the closing report. Ensure you have recounted before proceeding.
                  </p>
                  <input 
                    type="text" 
                    placeholder="Add a note explaining this variance..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="mt-3 w-full bg-adu-background/50 border border-adu-border rounded-md px-3 py-2 text-sm text-adu-text"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: CARD & TIPS */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-subtitle1 font-medium text-adu-text mb-6">Digital Payments & Tips</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-5 bg-adu-background border border-adu-border rounded-[16px]">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-adu-accent/20 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-adu-accent/70" />
                  </div>
                  <div>
                    <p className="text-body font-medium text-adu-text">Card/Online Net</p>
                    <p className="text-caption2 text-adu-text-muted">Expected bank deposit</p>
                  </div>
                </div>
                <CurrencyDisplay amount={summary.totalRevenue - summary.totalCashIn} className="text-lg tracking-tight font-light text-adu-text" />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: FINAL REPORT */}
        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-subtitle1 font-medium text-adu-text mb-6">Closing Summary</h2>
            
            <div className="space-y-6">
              <div>
                <p className="text-micro font-medium text-adu-text-muted uppercase tracking-tight mb-3">Revenue Totals</p>
                <div className="bg-adu-background border border-adu-border rounded-[16px] divide-y divide-white/5">
                  <div className="flex justify-between p-4">
                    <span className="text-adu-text-secondary">Total Revenue</span>
                    <CurrencyDisplay amount={summary.totalRevenue} className="text-adu-text font-medium" />
                  </div>
                  <div className="flex justify-between p-4">
                    <span className="text-adu-text-secondary">Total Cash In</span>
                    <CurrencyDisplay amount={summary.totalCashIn} className="text-adu-text font-medium" />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-micro font-medium text-adu-text-muted uppercase tracking-tight mb-3">Drawer Status</p>
                <div className="bg-adu-background border border-adu-border rounded-[16px] divide-y divide-white/5">
                  <div className="flex justify-between p-4">
                    <span className="text-adu-text-secondary">Expected Cash</span>
                    <CurrencyDisplay amount={summary.expectedCash} className="text-adu-text font-medium" />
                  </div>
                  <div className="flex justify-between p-4">
                    <span className="text-adu-text-secondary">Counted Cash</span>
                    <CurrencyDisplay amount={Number(cashCounted)} className="text-adu-text font-medium" />
                  </div>
                  <div className="flex justify-between p-4 bg-adu-surface">
                    <span className="text-adu-text-secondary font-medium">Variance</span>
                    <CurrencyDisplay amount={variance} className={cn("font-medium", variance === 0 ? "text-adu-success/70" : variance < 0 ? "text-adu-critical/70" : "text-adu-warning/70")} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-10 pt-6 border-t border-adu-border flex justify-between items-center">
          <Button 
            variant="ghost" 
            onClick={handleBack}
            disabled={step === 1}
            className="text-adu-text-secondary hover:text-adu-text" > Back </Button> {step < 4 ? ( <Button onClick={handleNext} className="hover:opacity-90"> Continue </Button> ) : ( <Button onClick={handleCloseDay} disabled={submitting} className="bg-adu-accent hover:bg-adu-accent text-white"> {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Confirm & Close Day
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
