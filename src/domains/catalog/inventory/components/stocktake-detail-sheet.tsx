"use client"

import * as React from "react"
import { useState, useEffect, useCallback } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { 
  getAuditAction, 
  submitAuditCountsAction, 
  completeAuditAction, 
  cancelAuditAction 
} from "../actions/inventory.actions"
import { toast } from "sonner"
import { Loader2, Check, X, ClipboardCheck, AlertTriangle } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

interface StocktakeDetailSheetProps {
  auditId: string | null
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function StocktakeDetailSheet({ auditId, onOpenChange, onSuccess }: StocktakeDetailSheetProps) {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [audit, setAudit] = useState<any>(null)
  
  const [counts, setCounts] = useState<Record<string, number>>({})

  const loadAudit = useCallback(async () => {
    if (!auditId) return
    setLoading(true)
    const res = await getAuditAction(auditId)
    if (res.success && res.data) {
      setAudit(res.data)
      
      const initial: Record<string, number> = {}
      ;(res.data as any).items.forEach((item: any) => {
        // Use actualStock if present, else default to 0 for input
        initial[item.productId] = item.actualStock ?? 0
      })
      setCounts(initial)
    }
    setLoading(false)
  }, [auditId])

  useEffect(() => {
    if (auditId) {
      loadAudit()
    } else {
      setAudit(null)
      setCounts({})
    }
  }, [auditId, loadAudit])

  const handleCancel = async () => {
    if (!auditId) return
    if (!confirm("Are you sure you want to cancel this stocktake? Progress will be lost.")) return
    setSaving(true)
    const res = await cancelAuditAction(auditId)
    setSaving(false)
    if (res.success) {
      toast.success("Stocktake cancelled")
      loadAudit()
      if (onSuccess) onSuccess()
    } else {
      toast.error(res.error || "Failed to cancel stocktake")
    }
  }

  const handleSaveProgress = async () => {
    if (!auditId) return
    setSaving(true)
    const items = Object.entries(counts).map(([productId, actualStock]) => ({ productId, actualStock }))
    const res = await submitAuditCountsAction(auditId, { items })
    setSaving(false)
    
    if (res.success) {
      toast.success("Progress saved")
      loadAudit()
    } else {
      toast.error(res.error || "Failed to save progress")
    }
  }

  const handleComplete = async () => {
    if (!auditId) return
    if (!confirm("Completing this stocktake will adjust inventory levels. Are you sure?")) return
    
    setSaving(true)
    // First save latest counts
    const items = Object.entries(counts).map(([productId, actualStock]) => ({ productId, actualStock }))
    const saveRes = await submitAuditCountsAction(auditId, { items })
    
    if (!saveRes.success) {
      toast.error(saveRes.error || "Failed to save final counts")
      setSaving(false)
      return
    }

    // Then complete
    const completeRes = await completeAuditAction(auditId)
    setSaving(false)
    
    if (completeRes.success) {
      toast.success("Stocktake completed and inventory updated")
      loadAudit()
      if (onSuccess) onSuccess()
    } else {
      toast.error(completeRes.error || "Failed to complete stocktake")
    }
  }

  if (!audit) {
    return (
      <Sheet open={!!auditId} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="bg-adu-background text-adu-text sm:max-w-xl w-[600px] flex items-center justify-center border-l border-adu-border">
          <Loader2 className="w-6 h-6 animate-spin text-adu-text-muted" />
        </SheetContent>
      </Sheet>
    )
  }

  const isInProgress = audit.status === "in_progress"
  const isCompleted = audit.status === "completed"

  return (
    <Sheet open={!!auditId} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="bg-adu-background text-adu-text sm:max-w-2xl w-[700px] flex flex-col p-0 border-l border-adu-border">
        <div className="p-6 pb-4 border-b border-adu-border flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <SheetTitle className="text-base font-medium text-adu-text">Stocktake</SheetTitle>
              {isInProgress ? <StatusBadge status="booked" label="In Progress" /> :
               isCompleted ? <StatusBadge status="completed" label="Completed" /> :
               <StatusBadge status="cancelled" label="Cancelled" />}
            </div>
            <p className="text-sm text-adu-text-secondary">Started on {format(new Date(audit.startedAt), "MMM d, yyyy")}</p>
          </div>
          
          <div className="flex gap-2">
            {isInProgress && (
              <>
                <Button variant="outline" size="sm" onClick={handleCancel} disabled={saving} className="border-adu-critical/30 text-adu-critical/70 hover:bg-adu-critical/10/10">
                  Cancel Stocktake
                </Button>
                <Button variant="outline" size="sm" onClick={handleSaveProgress} disabled={saving} className="border-adu-border text-adu-text hover:bg-adu-surface-hover">
                  {saving ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : null}
                  Save Progress
                </Button>
                <Button size="sm" onClick={handleComplete} disabled={saving} className="bg-adu-success text-foreground hover:bg-adu-success">
                  <ClipboardCheck className="w-3.5 h-3.5 mr-2" />
                  Complete Stocktake
                </Button>
              </>
            )}
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto bg-adu-surface/30">
          <div className="p-6 space-y-8">
            
            {/* Details Grid */}
            <div className="grid grid-cols-4 gap-6 bg-adu-surface p-5 rounded-[16px] border border-adu-border">
              <div>
                <p className="text-xs text-adu-text-muted uppercase tracking-tight mb-1">Status</p>
                <p className="text-sm font-medium capitalize">{audit.status.replace("_", " ")}</p>
              </div>
              <div>
                <p className="text-xs text-adu-text-muted uppercase tracking-tight mb-1">Total Items</p>
                <p className="text-sm font-medium">{audit.items.length}</p>
              </div>
              {isCompleted && (
                <>
                  <div>
                    <p className="text-xs text-adu-text-muted uppercase tracking-tight mb-1">Completed Date</p>
                    <p className="text-sm font-medium">{audit.completedAt ? format(new Date(audit.completedAt), "MMM d, yyyy") : "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-adu-text-muted uppercase tracking-tight mb-1">Discrepancies</p>
                    <p className="text-sm font-medium text-adu-warning">
                      {audit.items.filter((i: any) => i.discrepancy !== 0).length} items
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Items Table */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-adu-text uppercase tracking-tight">Inventory Counts</h3>
                {isInProgress && (
                  <p className="text-xs text-adu-text-secondary">Enter actual quantities found on shelves.</p>
                )}
              </div>
              
              <div className="border border-adu-border rounded-[16px] overflow-hidden bg-adu-surface">
                <table className="w-full text-sm">
                  <thead className="bg-adu-background border-b border-adu-border">
                    <tr>
                      <th className="text-left font-medium text-adu-text-secondary py-3 px-4">Product</th>
                      <th className="text-right font-medium text-adu-text-secondary py-3 px-4 w-28">Expected</th>
                      <th className="text-right font-medium text-adu-text-secondary py-3 px-4 w-32">Actual</th>
                      {isCompleted && (
                        <th className="text-right font-medium text-adu-text-secondary py-3 px-4 w-28">Diff</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-adu-border">
                    {audit.items.map((item: any) => {
                      const expected = item.expectedStock
                      const actual = isInProgress ? (counts[item.productId] ?? 0) : item.actualStock
                      const diff = actual - expected
                      const hasDiscrepancy = diff !== 0

                      return (
                        <tr key={item.id} className={isCompleted && hasDiscrepancy ? "bg-adu-warning/5" : ""}>
                          <td className="py-3 px-4">
                            <span className="font-medium text-adu-text block">{item.product.name}</span>
                            <span className="text-xs text-adu-text-muted">{item.product.sku || "No SKU"}</span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="font-medium text-adu-text-secondary">{expected}</span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {isInProgress ? (
                              <Input 
                                type="number" 
                                min="0"
                                value={counts[item.productId] ?? 0}
                                onChange={e => setCounts(prev => ({ ...prev, [item.productId]: Number(e.target.value) }))}
                                className="h-8 w-20 px-2 text-right bg-adu-neon text-white border-transparent border-adu-border text-adu-text  ml-auto"
                              />
                            ) : (
                              <span className="font-medium">{actual}</span>
                            )}
                          </td>
                          {isCompleted && (
                            <td className="py-3 px-4 text-right">
                              {hasDiscrepancy ? (
                                <span className={cn("font-medium", diff > 0 ? "text-adu-success" : "text-adu-warning")}>
                                  {diff > 0 ? "+" : ""}{diff}
                                </span>
                              ) : (
                                <span className="text-adu-text-muted">—</span>
                              )}
                            </td>
                          )}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
