"use client"

import { motion } from "framer-motion"
import { Plus } from "lucide-react"

interface UpsellRecommendation {
  id: string
  name: string
  price: number
  type: string
  reason: string
}

interface SmartCartUpsellProps {
  recommendation: UpsellRecommendation
  onAdd: (recommendation: UpsellRecommendation) => void
}

export function SmartCartUpsell({ recommendation, onAdd }: SmartCartUpsellProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className="mb-4 mx-4"
    >
      <div className="rounded-lg border border-border/50 bg-muted/30 p-3.5 flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-mono font-medium text-muted-foreground uppercase tracking-wide">
              Suggested Add-On
            </span>
          </div>
          <h4 className="text-xs font-medium text-foreground truncate">{recommendation.name}</h4>
          <p className="text-[11px] text-muted-foreground truncate">{recommendation.reason}</p>
        </div>
        
        <button
          onClick={() => onAdd(recommendation)}
          className="flex items-center gap-1 shrink-0 bg-foreground text-background hover:bg-foreground/90 text-xs font-medium px-2.5 py-1 rounded-md transition-colors"
        >
          <Plus className="w-3 h-3" />
          <span>+₹{recommendation.price}</span>
        </button>
      </div>
    </motion.div>
  )
}
