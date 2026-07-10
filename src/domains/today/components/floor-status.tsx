"use client"

// AdoreU — Live Business (Floor Zone)
// Design: Clustered status bars. Progressive disclosure. No endless lists.
// Rule: Default stays compact. Click expands. Never show fake graphics.

import { useState } from "react"
import type {
  FloorData,
  DayPhase,
  FloorAppointment,
  FloorWaiting,
} from "../types/owner-today.types"
import { cn } from "@/lib/utils"
import { ChevronDown, Clock, Sparkles, Zap } from "lucide-react"

// ─── Helpers ────────────────────────────────────────────────────────────────

function getFlags(flags: string[]) {
  if (!flags || flags.length === 0) return null

  return (
    <div className="flex gap-1 ml-2">
      {flags.includes("vip") && (
        <span className="bg-[#E8FF37]/20 text-[#E8FF37] text-[9px] uppercase tracking-widest font-bold px-1.5 py-0.5 rounded">
          VIP
        </span>
      )}
      {flags.includes("birthday") && (
        <span className="bg-purple-500/20 text-purple-400 text-[9px] uppercase tracking-widest font-bold px-1.5 py-0.5 rounded">
          B-DAY
        </span>
      )}
      {flags.includes("first_timer") && (
        <span className="bg-blue-500/20 text-blue-400 text-[9px] uppercase tracking-widest font-bold px-1.5 py-0.5 rounded">
          NEW
        </span>
      )}
    </div>
  )
}

function getStaffSummary(staff: FloorData["staff"]) {
  const ready = staff.filter((s) => s.status === "ready").length
  const busy = staff.filter((s) => s.status === "in_service").length
  const breakTime = staff.filter((s) => s.status === "break").length

  const parts = []
  if (ready > 0) parts.push(<span key="r" className="text-[#4ADE80]">Ready: {ready}</span>)
  if (busy > 0) parts.push(<span key="b" className="text-white/60">Busy: {busy}</span>)
  if (breakTime > 0) parts.push(<span key="br" className="text-[#FBBF24]">Break: {breakTime}</span>)

  if (parts.length === 0) return <span className="text-white/40">No staff on floor</span>

  return (
    <div className="flex items-center gap-2">
      {parts.reduce((prev, curr) => (
        <>{prev}<span className="text-white/20">·</span>{curr}</>
      ))}
    </div>
  )
}

// ─── Block Bar Component ────────────────────────────────────────────────────

function BlockBar({
  count,
  colorClass,
  maxBlocks = 12,
}: {
  count: number
  colorClass: string
  maxBlocks?: number
}) {
  const displayCount = Math.min(count, maxBlocks)
  
  if (count === 0) {
    return <span className="text-[12px] text-white/20 font-mono tracking-widest ml-3">---</span>
  }

  return (
    <div className="flex items-center gap-0.5 ml-3">
      {Array.from({ length: displayCount }).map((_, i) => (
        <div
          key={i}
          className={cn("w-1.5 h-3.5 rounded-[1px] opacity-90", colorClass)}
        />
      ))}
      {count > maxBlocks && (
        <span className="text-[10px] text-white/40 ml-1 font-semibold">+{count - maxBlocks}</span>
      )}
    </div>
  )
}

// ─── Collapsible Cluster ────────────────────────────────────────────────────

function Cluster<T>({
  label,
  count,
  colorClass,
  items,
  renderItem,
}: {
  label: string
  count: number
  colorClass: string
  items: T[]
  renderItem: (item: T, idx: number) => React.ReactNode
}) {
  const [isExpanded, setIsExpanded] = useState(false)

  if (count === 0) {
    return (
      <div className="flex items-center py-3 border-b border-white/[0.04] opacity-40">
        <div className="w-[80px] shrink-0">
          <span className="text-[12px] text-white/50 font-semibold uppercase tracking-[0.1em]">
            {label}
          </span>
        </div>
        <BlockBar count={0} colorClass={colorClass} />
        <span className="text-[14px] text-white/30 font-medium ml-auto">0</span>
      </div>
    )
  }

  return (
    <div className="border-b border-white/[0.04]">
      {/* Header Row */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center py-3 hover:bg-white/[0.02] transition-colors rounded-lg -mx-2 px-2 group"
      >
        <div className="w-[80px] shrink-0 text-left">
          <span className="text-[12px] text-white/70 font-semibold uppercase tracking-[0.1em]">
            {label}
          </span>
        </div>
        
        <BlockBar count={count} colorClass={colorClass} />
        
        <div className="ml-auto flex items-center gap-3">
          <span className="text-[14px] text-white font-semibold">{count}</span>
          <ChevronDown
            className={cn(
              "w-4 h-4 text-white/30 transition-transform duration-200",
              isExpanded && "rotate-180"
            )}
          />
        </div>
      </button>

      {/* Expanded Content */}
      <div
        className={cn(
          "overflow-hidden transition-all duration-300 ease-out-quart",
          isExpanded ? "max-h-[800px] opacity-100 mb-4" : "max-h-0 opacity-0"
        )}
      >
        <div className="pl-[88px] flex flex-col gap-1 mt-1 pr-2">
          {items.slice(0, 4).map(renderItem)}
          {items.length > 4 && (
            <div className="text-[11px] text-white/40 font-medium uppercase tracking-widest pt-2 pl-2">
              + {items.length - 4} more
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function FloorStatus({ data, phase }: { data: FloorData; phase: DayPhase }) {
  if (phase === "closing") return null

  const lateWaiting = data.waiting.filter((w) => w.waitingMinutes > 15)
  const normalWaiting = data.waiting.filter((w) => w.waitingMinutes <= 15)

  return (
    <div className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12" aria-label="Live Business">
      <p className="text-[10px] text-white/25 font-semibold uppercase tracking-[0.18em] mb-4">
        Live Business
      </p>

      <div className="bg-white/[0.015] border border-white/[0.05] rounded-xl p-4 md:p-6">
        
        {/* Running */}
        <Cluster
          label="Running"
          count={data.inService.length}
          colorClass="bg-[#4ADE80]"
          items={data.inService}
          renderItem={(apt: FloorAppointment, idx) => (
            <div key={apt.id || idx} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0 group">
              <div className="flex items-center">
                <span className="text-[13px] text-white/90 font-medium">{apt.customerName}</span>
                {getFlags(apt.flags)}
              </div>
              <div className="flex items-center gap-3 text-[12px]">
                <span className="text-white/40">{apt.staffName}</span>
                {apt.elapsedMinutes !== undefined && apt.totalMinutes && (
                  <span className="text-[#4ADE80] font-medium tabular-nums min-w-[40px] text-right">
                    {apt.elapsedMinutes}/{apt.totalMinutes}m
                  </span>
                )}
              </div>
            </div>
          )}
        />

        {/* Late */}
        {lateWaiting.length > 0 && (
          <Cluster
            label="Late"
            count={lateWaiting.length}
            colorClass="bg-[#F87171]"
            items={lateWaiting}
            renderItem={(w: FloorWaiting, idx) => (
              <div key={w.id || idx} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0">
                <div className="flex items-center">
                  <span className="text-[13px] text-white/90 font-medium">{w.customerName}</span>
                  {getFlags(w.flags)}
                </div>
                <div className="flex items-center gap-3 text-[12px]">
                  <span className="text-white/40">{w.assignedStaff}</span>
                  <span className="text-[#F87171] font-medium tabular-nums flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {w.waitingMinutes}m
                  </span>
                </div>
              </div>
            )}
          />
        )}

        {/* Waiting */}
        <Cluster
          label="Waiting"
          count={normalWaiting.length}
          colorClass="bg-[#FBBF24]"
          items={normalWaiting}
          renderItem={(w: FloorWaiting, idx) => (
            <div key={w.id || idx} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0">
              <div className="flex items-center">
                <span className="text-[13px] text-white/90 font-medium">{w.customerName}</span>
                {getFlags(w.flags)}
              </div>
              <div className="flex items-center gap-3 text-[12px]">
                <span className="text-white/40">{w.assignedStaff}</span>
                <span className="text-[#FBBF24] font-medium tabular-nums flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {w.waitingMinutes}m
                </span>
              </div>
            </div>
          )}
        />

        {/* Next Up */}
        <Cluster
          label="Next Up"
          count={data.nextUp.length}
          colorClass="bg-white/40"
          items={data.nextUp}
          renderItem={(apt: FloorAppointment, idx) => (
            <div key={apt.id || idx} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0">
              <div className="flex items-center">
                <span className="text-[13px] text-white/90 font-medium">{apt.customerName}</span>
                {getFlags(apt.flags)}
              </div>
              <div className="flex items-center gap-3 text-[12px]">
                <span className="text-white/40">{apt.serviceName}</span>
                <span className="text-white/60 font-medium">{apt.time}</span>
              </div>
            </div>
          )}
        />

        {/* Staff Summary Footer */}
        <div className="mt-4 pt-4 border-t border-white/[0.04] flex items-center justify-between">
          <span className="text-[12px] text-white/50 font-semibold uppercase tracking-[0.1em]">
            Staff
          </span>
          <div className="text-[12px] font-medium">
            {getStaffSummary(data.staff)}
          </div>
        </div>

      </div>
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function FloorSkeleton() {
  return (
    <div className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12" aria-hidden="true">
      <div className="adu-shimmer h-3 w-24 rounded mb-4" />
      <div className="bg-white/[0.015] border border-white/[0.05] rounded-xl p-4 md:p-6 space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0">
            <div className="adu-shimmer h-4 w-16 rounded" />
            <div className="flex items-center gap-1">
              <div className="adu-shimmer h-3.5 w-1.5 rounded-[1px]" />
              <div className="adu-shimmer h-3.5 w-1.5 rounded-[1px]" />
              <div className="adu-shimmer h-3.5 w-1.5 rounded-[1px]" />
            </div>
            <div className="adu-shimmer h-4 w-4 rounded ml-auto" />
          </div>
        ))}
        <div className="mt-4 pt-4 border-t border-white/[0.04] flex justify-between">
          <div className="adu-shimmer h-4 w-12 rounded" />
          <div className="adu-shimmer h-4 w-32 rounded" />
        </div>
      </div>
    </div>
  )
}

// ─── Empty ───────────────────────────────────────────────────────────────────

export function FloorEmpty() {
  return (
    <div className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12">
      <p className="text-[10px] text-white/25 font-semibold uppercase tracking-[0.18em] mb-4">
        Live Business
      </p>
      <div className="bg-white/[0.015] border border-white/[0.05] rounded-xl p-6 text-center">
        <p className="text-[13px] text-white/40">No live operations currently.</p>
      </div>
    </div>
  )
}
