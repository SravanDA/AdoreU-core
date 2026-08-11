"use client"

// AdoreU — Linear-Grade Action Items & Follow-ups
// High-priority client triage, schedule gap fills, and overdue follow-ups.

import { useState } from "react"
import { GlassCard } from "../signature/glass-card"
import type { MissionData, PulseData } from "../../types/owner-today.types"
import { cn } from "@/lib/utils"
import { AlertCircle, MessageSquare, Clock, CheckCircle2, ArrowUpRight, Copy, Check, UserCheck, Sparkles } from "lucide-react"

interface RevenueRecoverySentinelProps {
  mission: MissionData | null
  pulse: PulseData | null
  className?: string
}

export function RevenueRecoverySentinel({ mission, pulse, className }: RevenueRecoverySentinelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const oneThing = mission?.oneThing
  const nextGap = pulse?.nextGap

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <section className={cn("w-full flex flex-col gap-2.5", className)}>
      {/* Linear Section Header */}
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-zinc-400" />
          <h2 className="text-[13px] font-medium tracking-tight text-zinc-200">
            Action Items
          </h2>
        </div>
        <span className="text-[11px] font-mono text-zinc-400">
          {oneThing ? "3 items need review" : "All clear"}
        </span>
      </div>

      {/* 3 Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 items-stretch">
        {/* Card 1: Highest Priority Task / Guardrails */}
        {oneThing ? (
          <GlassCard className="p-4 flex flex-col justify-between" elevated hoverable>
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-300">
                  Needs Attention
                </span>
                <span className="text-[11px] text-zinc-400 font-mono">
                  {oneThing.impact.effortMinutes}m estimated
                </span>
              </div>

              <h3 className="text-[13px] font-medium text-white tracking-tight mb-1 line-clamp-2">
                {oneThing.headline}
              </h3>
              <p className="text-[12px] text-zinc-400 leading-normal line-clamp-3 mb-3">
                {oneThing.context}
              </p>
            </div>

            <div className="pt-3 border-t border-[#1e2026] flex items-center justify-between">
              <span className="text-[11px] font-mono text-zinc-400">
                Annual: <span className="text-zinc-200 font-medium">₹{oneThing.impact.customerAnnualRevenue.toLocaleString("en-IN")}</span>
              </span>
              <a
                href={
                  oneThing.preparedExecution?.whatsapp
                    ? `https://wa.me/${oneThing.preparedExecution.whatsapp.phone.replace(/\D/g, "")}?text=${encodeURIComponent(oneThing.preparedExecution.whatsapp.message)}`
                    : "#"
                }
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1 rounded bg-white text-black hover:bg-zinc-200 text-[11px] font-medium flex items-center gap-1.5 transition-colors"
              >
                <MessageSquare className="w-3 h-3" />
                <span>{oneThing.primaryCta.label}</span>
                <ArrowUpRight className="w-3 h-3 text-zinc-600" />
              </a>
            </div>
          </GlassCard>
        ) : (
          <GlassCard className="p-4 flex flex-col justify-between" hoverable>
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#181920] border border-[#272832] text-zinc-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-zinc-400" />
                  Guardrails
                </span>
                <span className="text-[11px] text-zinc-500 font-mono">
                  Nominal
                </span>
              </div>

              <h3 className="text-[13px] font-medium text-white tracking-tight mb-1">
                Operational Guardrails Clear
              </h3>
              <p className="text-[12px] text-zinc-400 leading-normal line-clamp-2 mb-3">
                No high-risk cancellations, customer friction alerts, or pending interventions today.
              </p>
            </div>

            <div className="pt-3 border-t border-[#1e2026] flex items-center justify-between">
              <span className="text-[11px] font-mono text-zinc-400">
                Status: <span className="text-zinc-200 font-medium">All Clear</span>
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                0 risks active
              </span>
            </div>
          </GlassCard>
        )}

        {/* Card 2: Open Slot Gap */}
        <GlassCard className="p-4 flex flex-col justify-between" hoverable>
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#181920] border border-[#272832] text-zinc-300 flex items-center gap-1">
                <Clock className="w-3 h-3 text-zinc-400" />
                Schedule Capacity
              </span>
              <span className="text-[11px] text-zinc-400 font-mono">
                {nextGap ? `${nextGap.durationMinutes}m open` : "94% Booked"}
              </span>
            </div>

            {nextGap ? (
              <>
                <h3 className="text-[13px] font-medium text-white tracking-tight mb-1">
                  Open Slot at {nextGap.time}
                </h3>
                <p className="text-[12px] text-zinc-400 leading-normal line-clamp-2 mb-3">
                  {nextGap.durationMinutes}-minute opening in afternoon chair schedule. Pre-filled offer ready to send.
                </p>
              </>
            ) : (
              <>
                <h3 className="text-[13px] font-medium text-white tracking-tight mb-1">
                  Afternoon Capacity On Track
                </h3>
                <p className="text-[12px] text-zinc-400 leading-normal line-clamp-2 mb-3">
                  No unbooked gaps exceeding 30 minutes in today's remaining schedule.
                </p>
              </>
            )}
          </div>

          <div className="pt-3 border-t border-[#1e2026] flex items-center justify-between">
            <span className="text-[11px] font-mono text-zinc-400">
              {nextGap ? `Est. value: ₹${(pulse?.capacityRemaining || 1800).toLocaleString("en-IN")}` : "94% Capacity"}
            </span>
            <button
              onClick={() => handleCopy("gap", "Hey! We had a quick slot open up today at 3:30 PM. Would you like to grab it with 15% off?")}
              className="px-2.5 py-1 rounded bg-[#16171d] hover:bg-[#1f2028] text-zinc-200 border border-[#272832] text-[11px] font-medium flex items-center gap-1.5 transition-colors"
            >
              {copiedId === "gap" ? <Check className="w-3 h-3 text-zinc-300" /> : <Copy className="w-3 h-3 text-zinc-400" />}
              <span>{copiedId === "gap" ? "Copied" : "Copy Invite"}</span>
            </button>
          </div>
        </GlassCard>

        {/* Card 3: Overdue Client Follow-up */}
        <GlassCard className="p-4 flex flex-col justify-between" hoverable>
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#181920] border border-[#272832] text-zinc-300 flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-zinc-400" />
                Client Outreach
              </span>
              <span className="text-[11px] text-zinc-400 font-mono">
                3 Overdue
              </span>
            </div>

            <h3 className="text-[13px] font-medium text-white tracking-tight mb-1">
              VIP Re-engagement
            </h3>
            <p className="text-[12px] text-zinc-400 leading-normal line-clamp-2 mb-3">
              3 regular clients have exceeded their usual 45-day visit interval. Rebooking message prepared.
            </p>
          </div>

          <div className="pt-3 border-t border-[#1e2026] flex items-center justify-between">
            <span className="text-[11px] font-mono text-zinc-400">
              Est. pipeline: <span className="text-zinc-200 font-medium">₹8,400</span>
            </span>
            <button
              onClick={() => handleCopy("vip", "Hi! It's been a while since your last hair spa with us. We've reserved a special seasonal care package for your next visit!")}
              className="px-2.5 py-1 rounded bg-[#16171d] hover:bg-[#1f2028] text-zinc-200 border border-[#272832] text-[11px] font-medium flex items-center gap-1.5 transition-colors"
            >
              {copiedId === "vip" ? <Check className="w-3 h-3 text-zinc-300" /> : <MessageSquare className="w-3 h-3 text-zinc-400" />}
              <span>{copiedId === "vip" ? "Copied" : "Copy Reminder"}</span>
            </button>
          </div>
        </GlassCard>
      </div>
    </section>
  )
}
