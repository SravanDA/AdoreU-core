"use client"

import { useState, useEffect } from "react"
import { Sparkles, FlaskConical, Plus, ChevronRight, History, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getCustomerFormulasAction } from "../actions/formula.actions"
import { FormulaSheet } from "./formula-sheet"
import { PatchTestBadge } from "./patch-test-badge"
import { format } from "date-fns"

interface AppointmentFormulaCardProps {
  customerId: string
  customerName: string
  appointmentId?: string
  staffName?: string
}

export function AppointmentFormulaCard({
  customerId,
  customerName,
  appointmentId,
  staffName
}: AppointmentFormulaCardProps) {
  const [formulas, setFormulas] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [sheetOpen, setSheetOpen] = useState(false)

  const loadFormulas = async () => {
    if (!customerId || customerId === "walk-in" || customerId === "quick-sale") {
      setLoading(false)
      return
    }
    try {
      const res = await getCustomerFormulasAction(customerId)
      if (res.success && res.data) {
        setFormulas(res.data)
      }
    } catch (err) {
      console.error("Failed to load formulas", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFormulas()
  }, [customerId])

  if (!customerId || customerId === "walk-in" || customerId === "quick-sale") {
    return null
  }

  const latestFormula = formulas[0]

  return (
    <div className="rounded-[14px] bg-adu-surface border border-adu-border p-4 space-y-3">
      {/* Header & Safety Badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-medium text-adu-text">Technical Formula & Safety</span>
        </div>
        <PatchTestBadge customerId={customerId} customerName={customerName} />
      </div>

      {/* Latest Formula Preview or Empty Prompt */}
      {loading ? (
        <div className="py-2 text-[11px] text-adu-text-muted">Loading technical records...</div>
      ) : latestFormula ? (
        <div className="p-3 rounded-[10px] bg-adu-background border border-adu-border/60 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-adu-text-muted">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Last mix: {format(new Date(latestFormula.createdAt), "dd MMM yyyy")}
            </span>
            <span className="font-medium text-purple-400 text-[10px] uppercase">Active Formula</span>
          </div>

          {latestFormula.notes && (
            <p className="text-xs text-adu-text font-medium leading-relaxed line-clamp-2">
              {latestFormula.notes}
            </p>
          )}

          {latestFormula.components?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {latestFormula.components.map((c: any) => (
                <span 
                  key={c.id} 
                  className="px-2 py-0.5 rounded text-[10px] font-mono bg-adu-surface border border-adu-border text-adu-text-secondary"
                >
                  {c.inventoryItem?.product?.name || "Shade"} ({c.quantity}{c.unit})
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="p-3 rounded-[10px] bg-adu-background/50 border border-dashed border-adu-border text-center space-y-1">
          <p className="text-xs text-adu-text-secondary">No chemical formulas logged yet.</p>
          <p className="text-[10px] text-adu-text-muted">Log developer ratios, color shades, or peel percentages.</p>
        </div>
      )}

      {/* Action Footer */}
      <div className="pt-1 flex items-center justify-between">
        <span className="text-[11px] text-adu-text-muted">
          {formulas.length} past record{formulas.length !== 1 ? "s" : ""}
        </span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setSheetOpen(true)}
          className="h-7 text-xs text-purple-400 hover:text-purple-300 hover:bg-purple-500/10 px-2.5"
        >
          {latestFormula ? "View / Log Formula" : "+ Add Formula"}
          <ChevronRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </div>

      <FormulaSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        customerId={customerId}
        customerName={customerName}
      />
    </div>
  )
}
