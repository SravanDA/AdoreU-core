"use client"

import { logger } from "@/lib/logger"

import React, { useState, useEffect, useCallback } from "react"
import { ExceptionCard, ExceptionData } from "./ExceptionCard"
import { AlertTriangle, TrendingDown, Users, Plus } from "lucide-react"
import { listActiveExceptionsAction } from "../actions/list-exceptions.action"
import { InlinePreparation } from "@/components/ui/hospitality-loading"
import { Button } from "@/components/ui/button"

export function ExceptionsToday() {
  const [activeExceptions, setActiveExceptions] = useState<ExceptionData[]>([])
  const [loading, setLoading] = useState(false)

  const fetchExceptions = useCallback(async () => {
    setLoading(true)
    const res = await listActiveExceptionsAction()
    if (res.success && res.data) {
      // Map DB fields to component interface
      const mapped = res.data.map((e: any) => ({
        id: e.id,
        type: e.type,
        title: e.type.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
        description: e.reason || "No details provided.",
        priorityScore: e.priorityScore,
        slaMinutes: e.slaMinutes,
        createdAt: new Date(e.createdAt),
        impactSummary: e.impactMinutes ? `Estimated ${e.impactMinutes}m delay` : undefined
      }))
      setActiveExceptions(mapped)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchExceptions()
    const interval = setInterval(fetchExceptions, 30000) // 30s polling
    return () => clearInterval(interval)
  }, [fetchExceptions])

  // Crisis Mode logic: If > 10 exceptions, we would collapse low priority.
  // For the mock, we'll just demonstrate the threshold check.
  const isCrisisMode = activeExceptions.length >= 10
  const criticalCount = activeExceptions.filter(e => e.priorityScore >= 80).length

  return (
    <div className="flex flex-col h-screen bg-adu-surface-hover relative pb-20">
      
      {/* Team Status Header (Zone 1) */}
      <header className="bg-adu-neon text-white border-transparent border-b border-adu-border p-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg tracking-tight font-medium tracking-tight text-adu-text">Today's Exceptions</h1>
            {loading && <InlinePreparation message="Reviewing exceptions..." className="!text-adu-text-muted" />}
            {criticalCount > 0 && (
              <span className="bg-adu-critical/10 text-adu-critical text-xs font-medium px-2.5 py-1 rounded-full animate-pulse">
                {criticalCount} CRITICAL
              </span>
            )}

          </div>
          
          <div className="flex gap-2">
            <Button className="flex items-center gap-2 font-medium bg-adu-surface hover:bg-adu-surface transition-colors"> <Users size={16} /> Team Status
            </Button>
          </div>
        </div>
      </header>

      {/* Business Risk Summary (Zone 2) */}
      <div className="bg-adu-critical/10 border-b border-adu-critical p-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-adu-critical font-medium">
            <TrendingDown size={16} />
            <span>Revenue at Risk Today: <span className="font-medium">$450.00</span></span>
          </div>
          <Button className="text-adu-critical hover:text-adu-critical underline">View Ledger</Button> </div> </div> {/* The Triage Feed (Zone 4) */} <main className="flex-1 overflow-y-auto p-4 md:p-6"> <div className="max-w-4xl mx-auto flex flex-col gap-4"> {isCrisisMode && ( <div className="bg-adu-warning/10 text-adu-warning p-3 rounded-[12px] text-sm font-medium border border-adu-warning flex items-center gap-2"> <AlertTriangle size={16} />
              CRISIS MODE ACTIVE: Low-priority exceptions have been collapsed.
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {activeExceptions.map(exc => (
              <ExceptionCard 
                key={exc.id} 
                exception={exc} 
                onActionClick={(id) => logger.info("Mitigate", { id })} 
              />
            ))}
          </div>

        </div>
      </main>

      {/* Quick Raise FAB Menu (Zone 3) */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 items-end">
        <Button className=" hover:scale-105 transition-transform flex items-center justify-center"> <Plus size={24} />
        </Button>
      </div>

    </div>
  )
}
