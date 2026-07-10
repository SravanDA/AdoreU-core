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
    <div className="bg-red-50 border border-red-100 rounded-[20px] p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
          <AlertCircle className="w-5 h-5 text-red-600" />
        </div>
        
        <div className="flex-1">
          <h3 className="text-red-900 font-semibold text-sm">
            AI Automation Failed: {actionType.replace(/_/g, ' ')}
          </h3>
          <p className="text-red-700 text-sm mt-1 mb-3">
            {errorMessage || "An unexpected error occurred during execution."}
          </p>
          
          <div className="bg-white/60 rounded-[20px] p-3 mb-4 text-xs font-mono text-red-800 overflow-x-auto">
            <div className="font-semibold text-red-900 mb-1">Attempted Payload:</div>
            {JSON.stringify(attemptedPayload, null, 2)}
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onRetry}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-sm font-medium rounded-[20px] transition-colors" > <RefreshCw className="w-4 h-4" />
              Retry AI Action
            </button>
            
            <button
              onClick={onManualTakeover}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-red-200 text-red-700 hover:bg-red-50 text-sm font-medium rounded-[20px] transition-colors" > <UserCog className="w-4 h-4" />
              Manual Takeover
            </button>
            
            <button
              onClick={onDismiss}
              className="text-sm text-red-600 hover:text-red-800 font-medium ml-auto"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
