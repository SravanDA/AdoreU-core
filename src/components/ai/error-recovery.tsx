"use client"

import React from "react"
import { AlertCircle, RefreshCw, ArrowRight, UserCog } from "lucide-react"

export interface AIErrorProps {
  actionType: string
  errorMessage: string
  attemptedPayload: Record<string, any>
  onRetry: () => void
  onManualTakeover: () => void
  onDismiss: () => void
}

export function ErrorRecovery({
  actionType,
  errorMessage,
  attemptedPayload,
  onRetry,
  onManualTakeover,
  onDismiss
}: AIErrorProps) {
  return (
    <div className="bg-adu-surface border border-adu-border rounded-[12px] p-5 ">
      <div className="flex items-start gap-4">
        <div className="w-6 h-6 rounded-full bg-adu-surface-hover flex items-center justify-center shrink-0">
          <AlertCircle className="w-5 h-5 text-adu-critical/70" />
        </div>
        
        <div className="flex-1">
          <h3 className="text-adu-text font-medium text-sm">
            AI Automation Failed: {actionType.replace(/_/g, ' ')}
          </h3>
          <p className="text-adu-text-secondary text-sm mt-1 mb-3">
            {errorMessage || "An unexpected error occurred during execution."}
          </p>
          
          <div className="bg-adu-background rounded-[12px] p-3 mb-4 text-xs font-mono text-adu-text-secondary overflow-x-auto">
            <div className="font-medium text-adu-text mb-1">Attempted Payload:</div>
            {JSON.stringify(attemptedPayload, null, 2)}
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onRetry}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-adu-neon text-white border-transparent hover:opacity-90 text-adu-text-inverse text-sm font-medium rounded-[12px] transition-colors" > <RefreshCw className="w-4 h-4" />
              Retry AI Action
            </button>
            
            <button
              onClick={onManualTakeover}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-adu-background border border-adu-border text-adu-text hover:bg-adu-surface-hover text-sm font-medium rounded-[12px] transition-colors" > <UserCog className="w-4 h-4" />
              Manual Takeover
            </button>
            
            <button
              onClick={onDismiss}
              className="text-sm text-adu-text-muted hover:text-adu-text font-medium ml-auto"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
