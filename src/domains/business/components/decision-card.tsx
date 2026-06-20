"use client"

// AdoreU — Decision Card
// Presents the highest-impact decision for the owner to accept or dismiss.

import { useState } from "react"
import type { BusinessDecision } from "../types/business.types"
import { Check, X, Zap, Loader2 } from "lucide-react"
import { executeDecisionAction, dismissDecisionAction } from "../actions/decision.actions"

export function DecisionCard({ decision }: { decision: BusinessDecision }) {
  const [isExecuting, setIsExecuting] = useState(false)
  const [isDismissing, setIsDismissing] = useState(false)
  const [completed, setCompleted] = useState(false)

  async function handleExecute() {
    setIsExecuting(true)
    try {
      await executeDecisionAction(decision)
      
      // Perform physical action medium
      if (decision.recommendedAction.medium === "whatsapp" && decision.recommendedAction.phone) {
        // Build the WhatsApp URL
        const phone = decision.recommendedAction.phone.replace(/[^0-9]/g, "")
        const text = encodeURIComponent("Hi, it's been a while since your last visit! We'd love to have you back.")
        window.open(`https://wa.me/${phone}?text=${text}`, "_blank")
      } else if (decision.recommendedAction.medium === "call" && decision.recommendedAction.phone) {
        window.open(`tel:${decision.recommendedAction.phone}`, "_self")
      }
      
      setCompleted(true)
    } catch (e) {
      console.error(e)
    } finally {
      setIsExecuting(false)
    }
  }

  async function handleDismiss() {
    setIsDismissing(true)
    try {
      await dismissDecisionAction(decision)
      // The server action revalidates the path, so Next.js will naturally fetch the next decision or hide this.
    } catch (e) {
      console.error(e)
      setIsDismissing(false)
    }
  }

  if (completed) {
    return (
      <div className="rounded-none border border-[#34C759]/20 bg-[#34C759]/5 p-6 relative flex flex-col items-center justify-center min-h-[240px] animate-in fade-in duration-500">
        <div className="w-12 h-12 bg-[#34C759]/20 rounded-full flex items-center justify-center mb-4">
          <Check className="w-6 h-6 text-[#34C759]" />
        </div>
        <h3 className="text-white font-medium text-[18px] mb-2">Action Executed</h3>
        <p className="text-[#34C759] text-[13px] text-center px-4">
          We will automatically track this. Success condition:
          <br/>
          <span className="font-semibold">
            {decision.successCriteria.requiredCount ? `${decision.successCriteria.requiredCount} ` : ""}
            {decision.successCriteria.eventType.replace(".", " ")}
            {` within ${decision.successCriteria.windowDays} days`}
          </span>
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-none border border-adu-border bg-gradient-to-b from-[#1A1D1F] to-[#141618] p-6 relative group overflow-hidden">
      {/* Decorative gradient glow */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-adu-sky/5 blur-3xl" />

      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-adu-sky" />
          <h2 className="text-[13px] text-adu-text-secondary tracking-wide uppercase">Today&apos;s Top Decision</h2>
        </div>
        <div className="px-2 py-0.5 rounded-none text-[11px] font-medium bg-adu-sky/10 text-adu-sky">
          Est. Value: ₹{decision.estimatedImpact.toLocaleString()}
        </div>
      </div>

      <div className="relative z-10">
        <h3 className="text-[20px] font-semibold text-white mb-2 leading-tight">
          {decision.title}
        </h3>
        <p className="text-[14px] text-adu-text-secondary mb-3 leading-relaxed">
          {decision.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className="px-2 py-1 rounded-none bg-white/5 text-adu-text-secondary text-[11px] border border-white/10">
            Effort: {decision.effortMinutes}m
          </span>
          <span className="px-2 py-1 rounded-none bg-white/5 text-adu-text-secondary text-[11px] border border-white/10">
            Confidence: {decision.confidence}%
          </span>
          <span className="px-2 py-1 rounded-none bg-white/5 text-adu-text-secondary text-[11px] border border-white/10 uppercase">
            {decision.urgency}
          </span>
        </div>
        
        <div className="bg-[#232729] rounded-none p-4 mb-6 border border-white/5">
          <p className="text-[12px] text-adu-text-muted italic">
            &quot;Based on our intelligence, {decision.reasoning.toLowerCase()}&quot;
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleExecute}
            disabled={isExecuting || isDismissing}
            className="flex-1 h-11 bg-white text-black text-[14px] font-medium rounded-none flex items-center justify-center gap-2 hover:bg-white/90 transition-colors disabled:opacity-50"
          >
            {isExecuting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {isExecuting ? "Executing..." : decision.recommendedAction.label || "Accept & Act"}
          </button>
          <button 
            onClick={handleDismiss}
            disabled={isExecuting || isDismissing}
            className="w-11 h-11 border border-adu-border text-adu-text-secondary rounded-none flex items-center justify-center hover:bg-white/5 transition-colors disabled:opacity-50"
          >
            {isDismissing ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}

export function DecisionCardSkeleton() {
  return (
    <div className="rounded-none border border-white/[0.04] bg-transparent p-6 relative overflow-hidden">
      {/* Header row */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-none bg-transparent border border-white/[0.06] adu-shimmer" />
          <div className="h-2 w-32 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        </div>
        <div className="h-4 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* Title */}
      <div className="h-5 w-3/4 bg-transparent border border-white/[0.06] adu-shimmer rounded-none mb-2" />
      <div className="h-5 w-1/2 bg-transparent border border-white/[0.06] adu-shimmer rounded-none mb-3" />

      {/* Description lines */}
      <div className="space-y-2 mb-4">
        <div className="h-3 w-full bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        <div className="h-3 w-4/5 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* Metric badges row */}
      <div className="flex gap-2 mb-4">
        <div className="h-6 w-16 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        <div className="h-6 w-20 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        <div className="h-6 w-12 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* Reasoning box */}
      <div className="bg-transparent rounded-none p-4 mb-6 border border-white/[0.04] space-y-2">
        <div className="h-2 w-full bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        <div className="h-2 w-2/3 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-11 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        <div className="w-11 h-11 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>
    </div>
  )
}
