"use client"

import { useState, useMemo } from "react"
import { ChevronLeft, ChevronRight, Plus, MoreVertical, BarChart2, MoreHorizontal } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from "date-fns"
import type { PulseData } from "../../types/owner-today.types"

interface ScheduleWidgetProps {
  upcoming: PulseData['upcoming']
  className?: string
}

export function ScheduleWidget({ upcoming, className }: ScheduleWidgetProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  
  // Pad beginning of month to align with weekday (0 = Sunday, 1 = Monday, etc.)
  // We'll use Monday = 1 as start of week for business standard
  const startDay = monthStart.getDay()
  const paddingDays = startDay === 0 ? 6 : startDay - 1
  const paddedDays = Array.from({ length: paddingDays }).map(() => null)

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1))
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1))

  return (
    <div className={cn("flex flex-col bg-card border border-border rounded-xl p-6 h-full", className)}>
      
      {/* Header aligned with Fresha */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-medium text-foreground tracking-tight">Upcoming appointments</h3>
          <span className="text-sm text-muted-foreground">Next 7 days</span>
        </div>
        <button className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-full hover:bg-muted/20">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Calendar Header (AdoreU functionality preserved) */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} className="w-6 h-6 flex items-center justify-center rounded hover:bg-foreground/10 transition-colors text-adu-text-secondary">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-[14px] font-medium text-adu-text">
          {format(currentDate, "MMMM yyyy")}
        </span>
        <button onClick={nextMonth} className="w-6 h-6 flex items-center justify-center rounded hover:bg-foreground/10 transition-colors text-adu-text-secondary">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="mb-6">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
            <div key={day} className="text-center text-[10px] font-medium text-adu-text-muted uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {paddedDays.map((_, i) => (
            <div key={`pad-${i}`} className="aspect-square" />
          ))}
          {days.map((day, i) => {
            const today = isToday(day)
            return (
              <div 
                key={i} 
                className={cn(
                  "aspect-square flex items-center justify-center rounded-full text-[12px] font-medium cursor-default transition-colors",
                  today ? "bg-adu-neon text-black" : "text-adu-text hover:bg-foreground/5"
                )}
              >
                {format(day, "d")}
              </div>
            )
          })}
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="flex flex-col gap-3 flex-1 min-h-[140px] pt-4">
        {upcoming.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center pb-8 pt-4">
            <BarChart2 className="w-12 h-12 text-[#7C55E3] mb-4 stroke-[1.5px]" />
            <h4 className="text-[17px] font-semibold text-foreground mb-1">Your schedule is empty</h4>
            <span className="text-[13px] text-muted-foreground">Make some appointments for schedule data to appear</span>
          </div>
        ) : (
          upcoming.slice(0, 3).map((appt) => (
            <div key={appt.id} className="flex items-start justify-between bg-foreground/[0.02] hover:bg-foreground/[0.04] p-3 rounded-xl transition-colors group cursor-pointer border border-foreground/5">
              <div className="flex flex-col gap-0.5">
                <span className="text-[13px] font-medium text-adu-text">{appt.service}</span>
                <span className="text-[12px] text-adu-text-secondary">{appt.detail}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-medium text-adu-text-secondary bg-black/20 px-2 py-0.5 rounded-full">{appt.time}</span>
                <button className="text-adu-text-muted hover:text-foreground opacity-0 group-hover:opacity-100 transition-all">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CTA Button */}
      <Link 
        href="/calendar"
        className="w-full mt-4 flex items-center justify-center gap-2 bg-adu-neon/10 hover:bg-adu-neon/20 text-adu-neon py-2.5 rounded-xl text-[13px] font-medium transition-colors border border-adu-neon/20"
      >
        <Plus className="w-4 h-4" />
        Create Activity
      </Link>
    </div>
  )
}

export function ScheduleWidgetSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("bg-card border border-border rounded-xl p-6 flex flex-col justify-between h-full animate-pulse", className)}>
      <div className="flex items-start justify-between mb-6">
        <div className="flex flex-col gap-2">
          <div className="w-48 h-6 bg-muted rounded" />
          <div className="w-24 h-4 bg-muted/60 rounded" />
        </div>
        <div className="w-8 h-8 rounded-full bg-muted" />
      </div>
      <div className="flex justify-between items-center mb-6">
        <div className="w-6 h-6 bg-muted rounded" />
        <div className="w-24 h-5 bg-muted rounded" />
        <div className="w-6 h-6 bg-muted rounded" />
      </div>
      <div className="grid grid-cols-7 gap-2 flex-1">
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} className="aspect-square bg-muted/50 rounded-full" />
        ))}
      </div>
    </div>
  )
}
