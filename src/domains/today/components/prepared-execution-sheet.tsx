"use client"

import { useState } from "react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import type { OneThingAction } from "../types/owner-today.types"
import { recordActionIntentAction } from "../actions/owner-today.actions"
import { Loader2, MessageCircle, Phone, Check } from "lucide-react"

interface PreparedExecutionSheetProps {
  action: OneThingAction
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PreparedExecutionSheet({ action, open, onOpenChange }: PreparedExecutionSheetProps) {
  const [isExecuting, setIsExecuting] = useState(false)
  const [isSent, setIsSent] = useState(false)
  
  const execution = action.preparedExecution

  const handleExecute = async () => {
    setIsExecuting(true)
    
    // In V1, we simulate navigating to WhatsApp/Dialer
    // Record intent to the server
    await recordActionIntentAction(
      action.id,
      execution.type === "whatsapp" ? "whatsapp_initiated" : "call_initiated",
      action.primaryCta.customerId
    )

    if (execution.type === "whatsapp" && execution.whatsapp) {
      const url = `https://wa.me/${execution.whatsapp.phone}?text=${encodeURIComponent(execution.whatsapp.message)}`
      window.open(url, "_blank", "noopener,noreferrer")
    }

    // Show confirmation UI
    setIsExecuting(false)
    setIsSent(true)
  }

  const handleConfirmSent = async () => {
    await recordActionIntentAction(
      action.id,
      execution.type === "whatsapp" ? "whatsapp_sent" : "call_completed",
      action.primaryCta.customerId
    )
    onOpenChange(false)
    // Wait for the server revalidation to clear the action from the UI
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[90vh] sm:h-[80vh] rounded-t-2xl bg-[#0a0a0a] p-0 sm:max-w-2xl sm:mx-auto">
        
        {/* Drag handle */}
        <div className="w-12 h-1.5 bg-adu-surface0 rounded-full mx-auto mt-4 mb-2" />

        <div className="px-6 sm:px-12 py-8 h-full flex flex-col">
          <SheetHeader className="text-left mb-8">
            <SheetTitle className="text-2xl font-light text-adu-text">Review & Send</SheetTitle>
            <SheetDescription className="text-adu-text-secondary text-[15px]">
              {action.impact.whyNow}
            </SheetDescription>
          </SheetHeader>

          {isSent ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <Check className="w-10 h-10 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-2xl font-light text-adu-text mb-2">Did you send it?</h3>
                <p className="text-adu-text-secondary">Confirming will mark this opportunity as handled.</p>
              </div>
              <div className="flex items-center gap-4 pt-4">
                <Button 
                  variant="outline" 
                  className="border-adu-border text-adu-text hover:bg-adu-surface-hover"
                  onClick={() => setIsSent(false)}
                >
                  I didn't send it
                </Button>
                <Button 
                  className="text-adu-text-inverse hover:bg-adu-surface-hover"
                  onClick={handleConfirmSent}
                >
                  Yes, I sent it
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              {/* WhatsApp Preview */}
              {execution.type === "whatsapp" && execution.whatsapp && (
                <div className="bg-[#111] rounded-2xl p-6 border border-adu-border relative">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-[#25D366]/20 flex items-center justify-center">
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    </div>
                    <span className="text-sm font-medium text-adu-text">WhatsApp Preview</span>
                  </div>
                  <div className="bg-adu-surface border-l-2 border-adu-border p-5 rounded-r-xl">
                    <p className="text-[15px] italic text-adu-text-secondary whitespace-pre-wrap leading-relaxed">
                      "{execution.whatsapp.message}"
                    </p>
                  </div>
                  <p className="text-xs text-adu-text/30 mt-4 px-2">
                    Message is completely editable in WhatsApp before sending.
                  </p>
                </div>
              )}

              {/* Call Preview */}
              {execution.type === "call" && execution.call && (
                <div className="bg-[#111] rounded-2xl p-6 border border-adu-border">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                      <Phone className="w-4 h-4 text-blue-400" />
                    </div>
                    <span className="text-sm font-medium text-adu-text">Talking Points</span>
                  </div>
                  <ul className="space-y-4">
                    {execution.call.talkingPoints.map((point, i) => (
                      <li key={i} className="flex gap-3 text-[15px] text-adu-text-secondary">
                        <span className="text-adu-text/20">•</span>
                        {point}
                      </li>
                    ))}
                  </ul>
                  {execution.call.contextNote && (
                    <div className="mt-6 p-4 bg-adu-surface rounded-xl border border-adu-border">
                      <p className="text-[13px] text-adu-text-muted">Context: {execution.call.contextNote}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-auto pt-8">
                <Button 
                  onClick={handleExecute}
                  disabled={isExecuting}
                  className="w-full text-adu-text-inverse hover:bg-adu-surface-hover font-medium transition-all"
                >
                  {isExecuting ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                    <span className="flex items-center justify-center gap-2">
                      {execution.type === "whatsapp" ? "Open in WhatsApp" : "Call now"}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
