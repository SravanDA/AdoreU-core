"use client"

import React, { useState, useEffect } from "react"
import { AlertCircle, Clock, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export type ExceptionType = 
  | "staff_sick" 
  | "customer_late" 
  | "walkout" 
  | "inventory_shortage" 
  | "payment_void"

export interface ExceptionData {
  id: string
  type: ExceptionType
  title: string
  description: string
  priorityScore: number
  slaMinutes: number
  createdAt: Date
  impactSummary?: string
}

interface ExceptionCardProps {
  exception: ExceptionData
  onActionClick: (id: string) => void
  reducedMotion?: boolean
}

export function ExceptionCard({ exception, onActionClick, reducedMotion = false }: ExceptionCardProps) {
  const [minutesRemaining, setMinutesRemaining] = useState<number>(0)

  // Simulate SLA countdown based on createdAt + slaMinutes
  useEffect(() => {
    const calculateRemaining = () => {
      const now = new Date()
      const expiryTime = new Date(exception.createdAt.getTime() + exception.slaMinutes * 60000)
      const diffMs = expiryTime.getTime() - now.getTime()
      setMinutesRemaining(Math.floor(diffMs / 60000))
    }
    
    calculateRemaining()
    const interval = setInterval(calculateRemaining, 60000)
    return () => clearInterval(interval)
  }, [exception])

  // Determine urgency visual state
  const isCritical = exception.priorityScore >= 80 || minutesRemaining <= 5
  const isWarning = exception.priorityScore >= 50 && minutesRemaining > 5 && minutesRemaining <= 15
  
  // High contrast mode & Pulse support
  const bgClass = isCritical 
    ? "bg-red-50 border-red-200" 
    : isWarning 
      ? "bg-amber-50 border-amber-200" 
      : "bg-adu-neon text-white border-transparent border-adu-border"

  const textClass = isCritical ? "text-red-900" : isWarning ? "text-amber-900" : "text-slate-900"
  
  // Pulse animation disabled if reducedMotion is true
  const pulseClass = isCritical && !reducedMotion ? "animate-pulse border-red-400" : ""

  return (
    <div className={`p-5 rounded-[24px] border ${bgClass} ${textClass} ${pulseClass}  transition-all flex flex-col gap-3 relative overflow-hidden group cursor-pointer hover:`}
         onClick={() => onActionClick(exception.id)}>
      
      {/* Top Row: Icon, Title, and SLA */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-[20px] ${isCritical ? "bg-red-900 text-red-100" : isWarning ? "bg-amber-900 text-amber-100" : "bg-slate-800 text-adu-text"}`}>
            <AlertCircle size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-lg">{exception.title}</h3>
            <p className={`text-sm ${isCritical ? "text-red-700/80" : isWarning ? "text-amber-700/80" : "text-slate-500"}`}>
              {exception.description}
            </p>
          </div>
        </div>

        {/* SLA Timer */}
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${isCritical ? "bg-red-900 border-red-700 text-red-100" : "bg-slate-800 border-adu-border text-adu-text"}`}>
          <Clock size={14} />
          {minutesRemaining > 0 ? `${minutesRemaining}m left` : "Breached"}
        </div>
      </div>

      {/* Impact Radius (Multi-Entity Display) */}
      {exception.impactSummary && (
        <div className={`mt-2 p-3 rounded-[20px] text-sm ${isCritical ? "bg-red-100/50" : "bg-slate-50"} border border-black/5`}>
          <span className="font-medium opacity-80 uppercase tracking-wider text-xs block mb-1">Downstream Impact</span>
          {exception.impactSummary}
        </div>
      )}

      {/* Action Row */}
      <div className="flex justify-end mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button className={`flex items-center gap-1 text-sm font-medium ${isCritical ? "text-red-700" : ""}`}> 
          Mitigate Exception <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  )
}
