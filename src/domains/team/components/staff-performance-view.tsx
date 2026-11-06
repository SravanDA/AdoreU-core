"use client"

import { Users, TrendingUp, Award, Clock } from "lucide-react"

export function StaffPerformanceView() {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h2 className="text-[28px] font-medium text-foreground tracking-tight mb-2">Team Performance</h2>
        <p className="text-[14px] text-muted-foreground font-medium tracking-tight">
          Review operational metrics, shift coverage, and service performance for your floor team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Staff</span>
            <Users className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-semibold text-foreground">4</div>
          <p className="text-xs text-muted-foreground mt-1">On current roster</p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Shift Fulfillment</span>
            <Clock className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-semibold text-foreground">98.5%</div>
          <p className="text-xs text-muted-foreground mt-1">Scheduled vs completed</p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Avg Service Rating</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-semibold text-foreground">4.9 / 5.0</div>
          <p className="text-xs text-muted-foreground mt-1">Based on guest reviews</p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Utilization</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-semibold text-foreground">84%</div>
          <p className="text-xs text-muted-foreground mt-1">Appointment hours vs total</p>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-card border border-border">
        <h3 className="text-base font-semibold text-foreground mb-4">Floor Coverage & Productivity</h3>
        <p className="text-sm text-muted-foreground">
          Detailed per-staff timesheets, commission splits, and hours are managed directly in the Shifts and Pay Runs tabs.
        </p>
      </div>
    </div>
  )
}
