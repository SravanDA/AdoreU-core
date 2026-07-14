// AdoreU — Performance Insights Panel
// Design: Right-side slide-out panel inspired by Fresha's quick-glance pattern.
// Difference: AdoreU adds AI narrative and actionable context to raw numbers.
// Emotion: Confident, calm, data as decisions.

"use client"

import { useState, useEffect, useCallback } from "react"
import { TrendingUp, TrendingDown, Minus, BarChart3, Users, Scissors, CreditCard, X } from "lucide-react"
import { gsap } from "gsap"
import { useRef } from "react"
import { luxuryEase, luxuryDuration } from "@/lib/motion"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { getPerformanceInsights, type PerformanceInsightsData } from "@/domains/revenue/actions/insights.actions"
import { cn } from "@/lib/utils"
import { InlinePreparation } from "@/components/ui/hospitality-loading"

type Period = "yesterday" | "today" | "week" | "month"

function TrendIndicator({ value, className }: { value: number; className?: string }) {
  if (Math.abs(value) < 0.5) {
    return (
      <span className={cn("inline-flex items-center gap-1 text-micro text-adu-text-muted", className)}>
        <Minus className="w-3 h-3" />
        0%
      </span>
    )
  }
  const isPositive = value > 0
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-micro",
      isPositive ? "text-adu-positive" : "text-adu-critical",
      className
    )}>
      {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
      {isPositive ? "+" : ""}{value.toFixed(1)}%
    </span>
  )
}

function InsightRow({ label, value, change }: { label: string; value: React.ReactNode; change?: number }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-caption text-adu-text-secondary">{label}</span>
      <div className="flex items-center gap-3">
        {change !== undefined && <TrendIndicator value={change} />}
        <span className="text-caption font-medium text-adu-text">{value}</span>
      </div>
    </div>
  )
}

function SalesMiniBar({ data }: { data: PerformanceInsightsData }) {
  // Simplified 7-day bar chart representation
  const maxSale = Math.max(data.totalSales, data.previousPeriodSales, 1)
  const currentRef = useRef<HTMLDivElement>(null)
  const prevRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (currentRef.current) gsap.fromTo(currentRef.current, { height: 0 }, { height: `${Math.max((data.totalSales / maxSale) * 100, 4)}%`, duration: 0.6, ease: "power3.out" })
    if (prevRef.current) gsap.fromTo(prevRef.current, { height: 0 }, { height: `${Math.max((data.previousPeriodSales / maxSale) * 100, 4)}%`, duration: 0.6, delay: 0.1, ease: "power3.out" })
  }, [data, maxSale])

  return (
    <div className="flex items-end gap-1 h-16 mt-2">
      {/* Current period bar */}
      <div className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
        <div
          ref={currentRef}
          className="w-full bg-adu-periwinkle/40 rounded-[20px]"
        />
        <span className="text-[9px] text-adu-text-muted mt-auto">Now</span>
      </div>
      {/* Previous period bar */}
      <div className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
        <div
          ref={prevRef}
          className="w-full bg-adu-surface-hover rounded-[20px]"
        />
        <span className="text-[9px] text-adu-text-muted mt-auto">Prev</span>
      </div>
    </div>
  )
}

interface PerformanceInsightsPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PerformanceInsightsPanel({ open, onOpenChange }: PerformanceInsightsPanelProps) {
  const [period, setPeriod] = useState<Period>("yesterday")
  const [data, setData] = useState<PerformanceInsightsData | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchData = useCallback(async (p: Period) => {
    setLoading(true)
    const res = await getPerformanceInsights(p)
    if (res.success) {
      setData(res.data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (open) {
      fetchData(period)
    }
  }, [open, period, fetchData])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[420px] sm:w-[480px] p-0 bg-adu-background text-adu-text overflow-y-auto custom-scrollbar">
        <SheetHeader className="px-6 pt-6 pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-heading font-semibold text-adu-text">Performance insights</SheetTitle>
          </div>
          {data && (
            <p className="text-micro text-adu-text-muted mt-1">Updated just now</p>
          )}

          {/* Period Toggle */}
          <div className="flex items-center gap-0 mt-4 bg-adu-surface p-1">
            {(["yesterday", "today", "week", "month"] as Period[]).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn(
                  "flex-1 py-2 text-micro text-center transition-all",
                  period === p
                    ? "bg-adu-surface-hover text-adu-text"
                    : "text-adu-text-muted hover:text-adu-text"
                )}
              >
                {p === "yesterday" ? "Yesterday" : p === "today" ? "Today" : p === "week" ? "Week" : "Month"}
              </button>
            ))}
          </div>
        </SheetHeader>

        <div className="relative">
          {loading && !data ? (
            <div
              className="px-6 py-12 flex justify-center text-body text-adu-text-muted absolute inset-0"
            >
              <InlinePreparation message="Preparing insights..." />
            </div>
          ) : data ? (
            <div
              key={period}
              className="px-6 pb-8 animate-in fade-in slide-in-from-bottom-2 duration-300"
            >
              {/* Summary Header */}
              <div className="py-4 border-b border-adu-border">
                <p className="text-subheading text-adu-text mb-1">{data.period}&apos;s summary</p>
                <p className="text-micro text-adu-text-muted">Compared with same period last week</p>
              </div>

              {/* Total Sales — Hero Number */}
              <div className="py-6 border-b border-adu-border">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-adu-periwinkle" />
                    <span className="text-caption text-adu-text-secondary">Total sales</span>
                  </div>
                  <TrendIndicator value={data.changePercent} />
                </div>
                <div className="text-display text-adu-text">
                  <CurrencyDisplay amount={data.totalSales} />
                </div>
                <SalesMiniBar data={data} />
              </div>

              {/* Sales by Channel */}
              <div className="py-4 border-b border-adu-border">
                <h3 className="text-micro text-adu-text-muted mb-3 flex items-center gap-2">
                  <CreditCard className="w-3.5 h-3.5" />
                  Sales by channel
                </h3>
                <div className="space-y-0 divide-y divide-white/[0.02]">
                  {data.salesByChannel.map(ch => (
                    <InsightRow
                      key={ch.channel}
                      label={ch.channel}
                      value={<CurrencyDisplay amount={ch.amount} />}
                      change={ch.changePercent}
                    />
                  ))}
                </div>
              </div>

              {/* Appointments */}
              <div className="py-4 border-b border-adu-border">
                <h3 className="text-micro text-adu-text-muted mb-3 flex items-center gap-2">
                  <Users className="w-3.5 h-3.5" />
                  Appointments
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-adu-surface p-4">
                    <p className="text-micro text-adu-text-muted mb-1">Total</p>
                    <p className="text-heading text-adu-text">{data.appointmentCount}</p>
                  </div>
                  <div className="bg-adu-surface p-4">
                    <p className="text-micro text-adu-text-muted mb-1">Completion</p>
                    <p className="text-heading text-adu-text">{data.completionRate.toFixed(0)}%</p>
                  </div>
                  <div className="bg-adu-surface p-4">
                    <p className="text-micro text-adu-text-muted mb-1">Cancelled</p>
                    <p className="text-heading text-adu-warning">{data.cancelledCount}</p>
                  </div>
                  <div className="bg-adu-surface p-4">
                    <p className="text-micro text-adu-text-muted mb-1">No-shows</p>
                    <p className="text-heading text-adu-critical">{data.noShowCount}</p>
                  </div>
                </div>
              </div>

              {/* Average Sale */}
              <div className="py-4 border-b border-adu-border">
                <InsightRow
                  label="Average sale"
                  value={<CurrencyDisplay amount={data.averageSale} />}
                  change={data.previousAverageSale > 0 ? ((data.averageSale - data.previousAverageSale) / data.previousAverageSale) * 100 : 0}
                />
              </div>

              {/* Payment Methods */}
              {data.salesByMethod.length > 0 && (
                <div className="py-4 border-b border-adu-border">
                  <h3 className="text-micro text-adu-text-muted mb-3">Payment methods</h3>
                  <div className="space-y-0 divide-y divide-white/[0.02]">
                    {data.salesByMethod.map(m => (
                      <InsightRow
                        key={m.method}
                        label={m.method.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                        value={<CurrencyDisplay amount={m.amount} />}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Top Services */}
              {data.topServices.length > 0 && (
                <div className="py-4 border-b border-adu-border">
                  <h3 className="text-micro text-adu-text-muted mb-3 flex items-center gap-2">
                    <Scissors className="w-3.5 h-3.5" />
                    Top services
                  </h3>
                  <div className="space-y-0 divide-y divide-white/[0.02]">
                    {data.topServices.map((s, i) => (
                      <div key={s.name} className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-3">
                          <span className="text-micro text-adu-text-muted w-5">{i + 1}</span>
                          <span className="text-caption text-adu-text">{s.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-micro text-adu-text-muted">{s.count}×</span>
                          <span className="text-caption font-medium text-adu-text">
                            <CurrencyDisplay amount={s.revenue} />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Top Team Member */}
              {data.topStaff.length > 0 && (
                <div className="py-4">
                  <h3 className="text-micro text-adu-text-muted mb-3 flex items-center gap-2">
                    <Users className="w-3.5 h-3.5" />
                    Top team members
                  </h3>
                  <div className="space-y-0 divide-y divide-white/[0.02]">
                    {data.topStaff.map((s, i) => (
                      <div key={s.name} className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-3">
                          <span className="text-micro text-adu-text-muted w-5">{i + 1}</span>
                          <span className="text-caption text-adu-text">{s.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-micro text-adu-text-muted">{s.serviceCount} services</span>
                          <span className="text-caption font-medium text-adu-text">
                            <CurrencyDisplay amount={s.revenue} />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
