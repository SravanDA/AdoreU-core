"use client"

import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

export type SuccessVariant = "payment" | "booking" | "membership" | "package" | "refund" | "settlement"

export interface SuccessConfig {
  variant: SuccessVariant
  headline: string
  primaryMessage: string
  supportingContext: string
  financialSummary?: { label: string; value: string; method?: string }
  primaryAction: { label: string; onClick: () => void }
  secondaryAction?: { label: string; onClick: () => void }
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  config: SuccessConfig | null
}

export function SuccessSheet({ open, onOpenChange, config }: Props) {
  if (!config) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        showCloseButton={false}
        className={cn(
          "max-w-[420px] p-10 flex flex-col items-center text-center sm:rounded-[12px] outline-none",
          // The strict animation overrides
          "duration-[220ms] data-closed:duration-[180ms]",
          "data-open:zoom-in-[0.98] data-closed:zoom-out-[0.98]"
        )}
      >
        <DialogTitle className="sr-only">{config.headline}</DialogTitle>
        <DialogDescription className="sr-only">{config.primaryMessage}</DialogDescription>
        
        {/* Visual Anchor */}
        <div className="w-6 h-6 rounded-full border border-adu-border flex items-center justify-center shrink-0 mb-2">
          <Check className="w-5 h-5 text-adu-text" strokeWidth={1.5} />
        </div>

        {/* Text Content */}
        <div className="space-y-4 w-full">
          <p className="text-[10px] uppercase tracking-[0.25em] font-medium text-adu-text">
            {config.headline}
          </p>
          <p className="text-lg tracking-tight font-light text-adu-text leading-tight">
            {config.primaryMessage}
          </p>
          <p className="text-sm text-adu-text-secondary mx-auto leading-relaxed px-4">
            {config.supportingContext}
          </p>
        </div>

        {/* Financial Summary */}
        {config.financialSummary && (
          <div className="w-full border-t border-b border-adu-border py-5 mt-4 flex flex-col items-center">
            <p className="text-[10px] text-adu-text-muted uppercase tracking-[0.2em] mb-2">{config.financialSummary.label}</p>
            <p className="text-base font-light text-adu-text">{config.financialSummary.value}</p>
            {config.financialSummary.method && (
              <p className="text-xs text-adu-text-muted mt-1">Paid via {config.financialSummary.method}</p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="w-full space-y-3 mt-6">
          <button 
            onClick={() => {
              config.primaryAction.onClick()
              onOpenChange(false)
            }}
            className="w-full h-8 bg-adu-neon text-white border-transparent text-adu-text-inverse text-[11px] font-medium uppercase tracking-[0.2em] hover:opacity-90 transition-colors"
          >
            {config.primaryAction.label}
          </button>
          
          {config.secondaryAction && (
            <button 
              onClick={() => {
                config.secondaryAction?.onClick()
                onOpenChange(false)
              }}
              className="w-full h-8 bg-transparent text-adu-text-secondary hover:text-adu-text border border-adu-border hover:border-adu-border text-[11px] font-medium uppercase tracking-[0.2em] transition-colors"
            >
              {config.secondaryAction.label}
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
