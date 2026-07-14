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
import { useRouter } from "next/navigation"

// ─── Main Export ─────────────────────────────────────────────────────────────

export function MissionZone({ data, phase }: { data: MissionData; phase: DayPhase }) {
  const router = useRouter()
  const topServices = data.topServices || []
  const topTeam = data.topTeam || []

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Top Services Table */}
      <div className="rounded-2xl border border-adu-border p-6">
        <h2 className="text-heading text-adu-text">Top services</h2>
        <p className="text-caption2 text-adu-text-secondary mt-0.5">By booking count</p>

        <div className="mt-5">
          {/* Header */}
          <div className="flex items-center py-2 border-b border-adu-border">
            <span className="flex-1 text-caption2 text-adu-text-secondary">Service</span>
            <span className="w-24 text-right text-caption2 text-adu-text-secondary">This month</span>
            <span className="w-24 text-right text-caption2 text-adu-text-secondary">Last month</span>
          </div>

          {/* Rows */}
          {topServices.map((svc, i) => (
            <div
              key={svc.name}
              onClick={() => router.push(`/sales?tab=recent-transactions`)}
              className={cn(
                "flex items-center py-3 group cursor-pointer transition-colors duration-200 hover:bg-adu-surface-hover px-3 -mx-3 rounded-lg",
                i < topServices.length - 1 && "border-b border-adu-border"
              )}
            >
              <span className="flex-1 text-body2 text-adu-text group-hover:text-adu-text transition-colors">{svc.name}</span>
              <span className="w-24 text-right text-body2 text-adu-text tabular-nums group-hover:text-adu-text transition-colors">{svc.thisMonth}</span>
              <span className="w-24 text-right text-body2 text-adu-text-secondary tabular-nums group-hover:text-adu-text-secondary transition-colors">{svc.lastMonth}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Team Member Table */}
      <div className="rounded-2xl border border-adu-border p-6">
        <h2 className="text-heading text-adu-text">Top team member</h2>
        <p className="text-caption2 text-adu-text-secondary mt-0.5">By revenue</p>

        <div className="mt-5">
          {/* Header */}
          <div className="flex items-center py-2 border-b border-adu-border">
            <span className="flex-1 text-caption2 text-adu-text-secondary">Team member</span>
            <span className="w-24 text-right text-caption2 text-adu-text-secondary">This month</span>
            <span className="w-24 text-right text-caption2 text-adu-text-secondary">Last month</span>
          </div>

          {/* Rows */}
          {topTeam.map((member, i) => (
            <div
              key={member.name}
              onClick={() => router.push(`/team`)}
              className={cn(
                "flex items-center py-3 group cursor-pointer transition-colors duration-200 hover:bg-adu-surface-hover px-3 -mx-3 rounded-lg",
                i < topTeam.length - 1 && "border-b border-adu-border"
              )}
            >
              <div className="flex items-center gap-3 flex-1">
                <div className="w-7 h-7 rounded-full bg-adu-surface-hover flex items-center justify-center text-[11px] font-semibold text-adu-text shrink-0 group-hover:bg-adu-surface-hover transition-colors">
                  {member.name[0]}
                </div>
                <span className="text-body2 text-adu-text group-hover:text-adu-text transition-colors">{member.name}</span>
              </div>
              <span className="w-24 text-right text-body2 text-adu-text tabular-nums group-hover:text-adu-text transition-colors">{member.thisMonth}</span>
              <span className="w-24 text-right text-body2 text-adu-text-secondary tabular-nums group-hover:text-adu-text-secondary transition-colors">{member.lastMonth}</span>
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
        <div key={table} className="rounded-2xl border border-adu-border p-6">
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
      <div className="rounded-2xl border border-adu-border p-6">
        <h2 className="text-heading text-adu-text">Top services</h2>
        <p className="text-body2 text-adu-text-secondary py-8 text-center mt-4">No data yet</p>
      </div>
      <div className="rounded-2xl border border-adu-border p-6">
        <h2 className="text-heading text-adu-text">Top team member</h2>
        <p className="text-body2 text-adu-text-secondary py-8 text-center mt-4">No data yet</p>
      </div>
    </div>
  )
}
