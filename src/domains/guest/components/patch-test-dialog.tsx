"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ShieldCheck, AlertTriangle, CheckCircle2, Loader2, Sparkles, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { recordPatchTestAction } from "../actions/patch-test.actions"

interface PatchTestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customerId: string
  customerName: string
  onSuccess?: () => void
}

export function PatchTestDialog({
  open,
  onOpenChange,
  customerId,
  customerName,
  onSuccess
}: PatchTestDialogProps) {
  const [productUsed, setProductUsed] = useState("")
  const [result, setResult] = useState<"negative" | "positive">("negative")
  const [notes, setNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!productUsed.trim()) {
      return toast.error("Please specify the product or formulation tested")
    }

    setSubmitting(true)
    try {
      const res = await recordPatchTestAction({
        customerId,
        productUsed: productUsed.trim(),
        result,
        notes: notes.trim()
      })

      if (res.success) {
        toast.success(
          result === "negative" 
            ? "Patch test logged as Safe (Negative)" 
            : "Allergy warning recorded on guest profile"
        )
        setProductUsed("")
        setNotes("")
        setResult("negative")
        onOpenChange(false)
        onSuccess?.()
      } else {
        toast.error(res.error || "Failed to record patch test")
      }
    } catch (err: any) {
      toast.error(err.message || "An error occurred")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-adu-background border-adu-border p-6 rounded-[20px] shadow-2xl">
        <DialogHeader className="border-b border-adu-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <DialogTitle className="text-lg font-medium text-adu-text tracking-tight">
                Record Allergy Patch Test
              </DialogTitle>
              <p className="text-xs text-adu-text-secondary">
                Guest: <span className="text-adu-text font-medium">{customerName}</span>
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="p-3 rounded-lg bg-adu-surface border border-adu-border text-xs text-adu-text-secondary leading-relaxed">
            Allergy alert tests verify skin compatibility 48 hours prior to oxidative coloring, keratin smoothing, or chemical treatments. Valid for 6 months.
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-adu-text">Product / Chemical Formulation Tested</Label>
            <Input 
              placeholder="e.g. Wella Koleston 5/0 + 6% Welloxon"
              value={productUsed}
              onChange={(e) => setProductUsed(e.target.value)}
              className="h-10 bg-adu-surface border-adu-border text-adu-text text-xs"
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-adu-text">Test Outcome / Reaction (48h Observation)</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setResult("negative")}
                className={`p-3 rounded-[12px] border text-left flex flex-col gap-1 transition-all ${
                  result === "negative"
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-adu-border bg-adu-surface hover:bg-adu-surface-hover"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Clear / Negative
                </div>
                <span className="text-[10px] text-adu-text-secondary">No redness or irritation. Safe to proceed.</span>
              </button>

              <button
                type="button"
                onClick={() => setResult("positive")}
                className={`p-3 rounded-[12px] border text-left flex flex-col gap-1 transition-all ${
                  result === "positive"
                    ? "border-rose-500/40 bg-rose-500/10"
                    : "border-adu-border bg-adu-surface hover:bg-adu-surface-hover"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-rose-400">
                  <AlertTriangle className="w-3.5 h-3.5" /> Positive (Allergy)
                </div>
                <span className="text-[10px] text-adu-text-secondary">Redness/swelling. Flags permanent allergy.</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-adu-text">Clinical Notes / Skin Reaction Details</Label>
            <Textarea 
              placeholder="e.g. Applied behind ear lobe. Checked after 48h. Skin clear."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[80px] bg-adu-surface border-adu-border text-adu-text text-xs resize-none"
            />
          </div>

          <div className="pt-3 border-t border-adu-border flex items-center justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={submitting || !productUsed.trim()} 
              className={result === "positive" ? "bg-rose-600 text-white" : "bg-adu-neon text-white"}
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Patch Test"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
