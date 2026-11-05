"use client"

import { Loader2 } from "lucide-react"

interface PosProcessingOverlayProps {
  open: boolean
}

export function PosProcessingOverlay({ open }: PosProcessingOverlayProps) {
  if (!open) return null

  return (
    <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card border border-border/50 shadow-2xl max-w-sm w-full mx-4 text-center">
        <div className="w-12 h-12 rounded-full bg-muted/60 border border-border/60 flex items-center justify-center mb-4">
          <Loader2 className="w-5 h-5 text-foreground animate-spin" />
        </div>

        <h2 className="text-base font-medium text-foreground tracking-tight mb-1">
          Processing Payment
        </h2>
        <p className="text-xs text-muted-foreground">
          Recording settlement and finalizing transaction ledger...
        </p>
      </div>
    </div>
  )
}
