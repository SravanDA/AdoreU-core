"use client"

// AdoreU — Linear-Grade Command Bar
// Pixel-perfect top navigation with breadcrumbs, active state indicator, velocity stats, and command triggers.

import { Odometer } from "../signature/odometer"
import { BreathingDot } from "../signature/breathing-dot"
import type { OperationalStatus } from "../../types/owner-today.types"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { Plus, Search, Calendar, ChevronRight, Zap } from "lucide-react"

interface TodayPulseBarProps {
  revenueEarned: number
  scheduleServed: number
  scheduleTotal: number
  status: OperationalStatus
  className?: string
}

export function TodayPulseBar({
  revenueEarned,
  scheduleServed,
  scheduleTotal,
  status,
  className,
}: TodayPulseBarProps) {
  const remaining = Math.max(scheduleTotal - scheduleServed, 0)
  const dotStatus = status === "healthy" ? "healthy" : status === "attention" ? "attention" : "critical"
  const statusLabel = status === "healthy" ? "On Track" : status === "attention" ? "Needs Attention" : "Behind Pace"

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-[#08090b]/95 backdrop-blur-sm border-b border-[#1f2026]",
        className
      )}
    >
      <div className="w-full max-w-[1400px] mx-auto px-4 md:px-8 h-12 flex items-center justify-between">
        {/* Left: Linear Breadcrumbs + Live Status */}
        <div className="flex items-center gap-2 text-[13px]">
          <span className="text-zinc-400 font-medium hover:text-zinc-200 transition-colors cursor-pointer">
            AdoreU
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-zinc-200 font-medium">
            Today
          </span>

          <div className="h-3 w-px bg-[#272832] mx-2 hidden sm:block" />

          <BreathingDot status={dotStatus} size="sm" label={statusLabel} className="hidden sm:inline-flex" />
        </div>

        {/* Center: Linear Tabular Metric Capsule */}
        <div className="hidden lg:flex items-center gap-3 bg-[#111216] px-3 py-1 rounded-md border border-[#1f2026] text-[12px]">
          <div className="flex items-center gap-1.5">
            <span className="text-zinc-500 font-mono text-[11px]">REVENUE</span>
            <Odometer value={revenueEarned} prefix="₹" className="text-white font-medium tabular-nums" />
          </div>
          <span className="text-zinc-700">·</span>
          <div className="flex items-center gap-1.5 text-zinc-300">
            <span className="font-mono text-zinc-200">{scheduleServed}</span>
            <span className="text-zinc-500">of</span>
            <span className="font-mono text-zinc-400">{scheduleTotal}</span>
            <span className="text-zinc-500">completed</span>
          </div>
          <span className="text-zinc-700">·</span>
          <div className="flex items-center gap-1 text-zinc-400 font-mono text-[11px]">
            <span>{remaining} remaining</span>
          </div>
        </div>

        {/* Right: Linear Search & Action Buttons with Keyboard Shortcut Tags */}
        <div className="flex items-center gap-2">
          {/* Quick Search / Command Palette Hint */}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
            className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#121318] hover:bg-[#181a20] border border-[#1f2026] text-[12px] text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="text-[11px]">Search</span>
            <kbd className="h-4 px-1.5 flex items-center justify-center text-[10px] font-mono text-zinc-400 bg-[#1c1d24] border border-[#272832] rounded">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/calendar"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#121318] hover:bg-[#181a20] text-[12px] font-medium text-zinc-300 border border-[#1f2026] hover:border-[#272832] transition-colors"
          >
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden md:inline">Calendar</span>
          </Link>

          <Link
            href="/sales"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white text-black hover:bg-zinc-200 text-[12px] font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Sale</span>
            <kbd className="hidden md:inline-flex h-4 px-1 text-[9px] font-mono text-zinc-600 bg-black/10 rounded items-center">
              N
            </kbd>
          </Link>
        </div>
      </div>
    </header>
  )
}


