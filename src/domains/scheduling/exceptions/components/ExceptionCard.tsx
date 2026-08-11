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
    ? "bg-adu-critical/10 border-adu-critical" 
    : isWarning 
      ? "bg-adu-warning/10 border-adu-warning" 
      : "bg-adu-neon text-white border-transparent border-adu-border"

  const textClass = isCritical ? "text-adu-critical" : isWarning ? "text-adu-warning" : "text-adu-text"
  
  // Pulse animation disabled if reducedMotion is true
  const pulseClass = isCritical && !reducedMotion ? "animate-pulse border-adu-critical" : ""

  return (
    <div className={`p-5 rounded-[12px] border ${bgClass} ${textClass} ${pulseClass}  transition-all flex flex-col gap-3 relative overflow-hidden group cursor-pointer hover:`}
         onClick={() => onActionClick(exception.id)}>
      
      {/* Top Row: Icon, Title, and SLA */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-[12px] ${isCritical ? "bg-adu-critical text-adu-critical/70" : isWarning ? "bg-adu-warning text-adu-warning/70" : "bg-adu-background text-adu-text"}`}>
            <AlertCircle size={20} />
          </div>
          <div>
            <h3 className="font-medium text-lg">{exception.title}</h3>
            <p className={`text-sm ${isCritical ? "text-adu-critical/80" : isWarning ? "text-adu-warning/80" : "text-adu-text-muted"}`}>
              {exception.description}
            </p>
          </div>
        </div>

        {/* SLA Timer */}
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${isCritical ? "bg-adu-critical border-adu-critical text-adu-critical/70" : "bg-adu-background border-adu-border text-adu-text"}`}>
          <Clock size={14} />
          {minutesRemaining > 0 ? `${minutesRemaining}m left` : "Breached"}
        </div>
      </div>

      {/* Impact Radius (Multi-Entity Display) */}
      {exception.impactSummary && (
        <div className={`mt-2 p-3 rounded-[12px] text-sm ${isCritical ? "bg-adu-critical/10/50" : "bg-adu-surface-hover"} border border-black/5`}>
          <span className="font-medium opacity-80 uppercase tracking-tight text-xs block mb-1">Downstream Impact</span>
          {exception.impactSummary}
        </div>
      )}

      {/* Action Row */}
      <div className="flex justify-end mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button className={`flex items-center gap-1 text-sm font-medium ${isCritical ? "text-adu-critical" : ""}`}> 
          Mitigate Exception <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  )
}
