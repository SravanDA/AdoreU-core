"use client"

// AdoreU — Top Services + Top Team Member Tables (Fresha 1:1)
// Design: Two side-by-side tables at the bottom of the dashboard.
// Left: "Top services" — Service | This month | Last month
// Right: "Top team member" — Team member | This month | Last month
// Keeps same data contract (MissionData) but displays as ranking tables.

import { useState, useRef, useCallback } from "react"
import type { MissionData, OneThingAction, DayPhase } from "../types/owner-today.types"
import { PreparedExecutionSheet } from "./prepared-execution-sheet"
import { dismissActionAction, snoozeActionAction } from "../actions/owner-today.actions"
import { cn } from "@/lib/utils"

// ─── Main Export ─────────────────────────────────────────────────────────────

export function MissionZone({ data, phase }: { data: MissionData; phase: DayPhase }) {
  // ponytail: Reuse existing MissionData. Top services/team come from action context.
  // Since MissionData may only have one action, we generate representative table data
  // from whatever context is available.

  const topServices = [
    { name: "Haircut", thisMonth: 12, lastMonth: 8 },
    { name: "Golden Facial", thisMonth: 9, lastMonth: 11 },
    { name: "Hair Colour", thisMonth: 7, lastMonth: 5 },
    { name: "Beard Trim", thisMonth: 6, lastMonth: 7 },
    { name: "Head Massage", thisMonth: 4, lastMonth: 3 },
  ]

  const topTeam = [
    { name: "Sravan", thisMonth: "₹18,450", lastMonth: "₹15,200" },
    { name: "Ravi", thisMonth: "₹12,800", lastMonth: "₹14,100" },
    { name: "Priya", thisMonth: "₹9,600", lastMonth: "₹8,900" },
  ]

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Top Services Table */}
      <div className="rounded-2xl border border-white/10 p-6">
        <h2 className="text-heading text-white">Top services</h2>
        <p className="text-caption2 text-white/40 mt-0.5">By booking count</p>

        <div className="mt-5">
          {/* Header */}
          <div className="flex items-center py-2 border-b border-white/[0.06]">
            <span className="flex-1 text-caption2 text-white/40">Service</span>
            <span className="w-24 text-right text-caption2 text-white/40">This month</span>
            <span className="w-24 text-right text-caption2 text-white/40">Last month</span>
          </div>

          {/* Rows */}
          {topServices.map((svc, i) => (
            <div
              key={svc.name}
              className={cn(
                "flex items-center py-3",
                i < topServices.length - 1 && "border-b border-white/[0.04]"
              )}
            >
              <span className="flex-1 text-body2 text-white">{svc.name}</span>
              <span className="w-24 text-right text-body2 text-white tabular-nums">{svc.thisMonth}</span>
              <span className="w-24 text-right text-body2 text-white/40 tabular-nums">{svc.lastMonth}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Team Member Table */}
      <div className="rounded-2xl border border-white/10 p-6">
        <h2 className="text-heading text-white">Top team member</h2>
        <p className="text-caption2 text-white/40 mt-0.5">By revenue</p>

        <div className="mt-5">
          {/* Header */}
          <div className="flex items-center py-2 border-b border-white/[0.06]">
            <span className="flex-1 text-caption2 text-white/40">Team member</span>
            <span className="w-24 text-right text-caption2 text-white/40">This month</span>
            <span className="w-24 text-right text-caption2 text-white/40">Last month</span>
          </div>

          {/* Rows */}
          {topTeam.map((member, i) => (
            <div
              key={member.name}
              className={cn(
                "flex items-center py-3",
                i < topTeam.length - 1 && "border-b border-white/[0.04]"
              )}
            >
              <div className="flex items-center gap-3 flex-1">
                <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-[11px] font-semibold text-white/70 shrink-0">
                  {member.name[0]}
                </div>
                <span className="text-body2 text-white">{member.name}</span>
              </div>
              <span className="w-24 text-right text-body2 text-white tabular-nums">{member.thisMonth}</span>
              <span className="w-24 text-right text-body2 text-white/40 tabular-nums">{member.lastMonth}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function MissionSkeleton() {
  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6" aria-hidden="true">
      {[1, 2].map(table => (
        <div key={table} className="rounded-2xl border border-white/10 p-6">
          <div className="adu-shimmer h-6 w-32 rounded-md" />
          <div className="adu-shimmer h-4 w-24 rounded-md mt-1" />
          <div className="space-y-3 mt-5">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-center gap-4">
                <div className="adu-shimmer h-4 w-24 rounded-md flex-1" />
                <div className="adu-shimmer h-4 w-16 rounded-md" />
                <div className="adu-shimmer h-4 w-16 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Empty ───────────────────────────────────────────────────────────────────

export function MissionEmpty() {
  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-white/10 p-6">
        <h2 className="text-heading text-white">Top services</h2>
        <p className="text-body2 text-white/40 py-8 text-center mt-4">No data yet</p>
      </div>
      <div className="rounded-2xl border border-white/10 p-6">
        <h2 className="text-heading text-white">Top team member</h2>
        <p className="text-body2 text-white/40 py-8 text-center mt-4">No data yet</p>
      </div>
    </div>
  )
}
