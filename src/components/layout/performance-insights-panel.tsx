// AdoreU — Performance Insights Panel
// Design: Right-side slide-out panel inspired by Fresha's quick-glance pattern.
// Difference: AdoreU adds AI narrative and actionable context to raw numbers.
// Emotion: Confident, calm, data as decisions.

"use client"

import { useState, useEffect, useCallback } from "react"
import { TrendingUp, TrendingDown, Minus, BarChart3, Users, Scissors, CreditCard, X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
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
        <span className="text-caption font-medium text-white">{value}</span>
      </div>
    </div>
  )
}

function SalesMiniBar({ data }: { data: PerformanceInsightsData }) {
  // Simplified 7-day bar chart representation
  const maxSale = Math.max(data.totalSales, data.previousPeriodSales, 1)
  return (
    <div className="flex items-end gap-1 h-16 mt-2">
      {/* Current period bar */}
      <div className="flex-1 flex flex-col items-center gap-1">
        <motion.div
          className="w-full bg-adu-periwinkle/40 rounded-[20px]"
          initial={{ height: 0 }}
          animate={{ height: `${Math.max((data.totalSales / maxSale) * 100, 4)}%` }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        />
        <span className="text-[9px] text-adu-text-muted">Now</span>
      </div>
      {/* Previous period bar */}
      <div className="flex-1 flex flex-col items-center gap-1">
        <motion.div
          className="w-full bg-white/[0.06] rounded-[20px]"
          initial={{ height: 0 }}
          animate={{ height: `${Math.max((data.previousPeriodSales / maxSale) * 100, 4)}%` }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
        />
        <span className="text-[9px] text-adu-text-muted">Prev</span>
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
      <SheetContent className="w-[420px] sm:w-[480px] p-0 bg-adu-background border-l border-white/15 text-white overflow-y-auto custom-scrollbar">
        <SheetHeader className="px-6 pt-6 pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-heading font-semibold text-white">Performance insights</SheetTitle>
          </div>
          {data && (
            <p className="text-micro text-adu-text-muted mt-1">Updated just now</p>
          )}

          {/* Period Toggle */}
          <div className="flex items-center gap-0 mt-4 bg-white/[0.03] p-1">
            {(["yesterday", "today", "week", "month"] as Period[]).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn(
                  "flex-1 py-2 text-micro text-center transition-all",
                  period === p
                    ? "bg-white/[0.08] text-white"
                    : "text-adu-text-muted hover:text-white"
                )}
              >
                {p === "yesterday" ? "Yesterday" : p === "today" ? "Today" : p === "week" ? "Week" : "Month"}
              </button>
            ))}
          </div>
        </SheetHeader>

        <AnimatePresence mode="wait">
          {loading && !data ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-6 py-12 flex justify-center text-body text-adu-text-muted"
            >
              <InlinePreparation message="Preparing insights..." />
            </motion.div>
          ) : data ? (
            <motion.div
              key={period}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="px-6 pb-8"
            >
              {/* Summary Header */}
              <div className="py-4 border-b border-white/15">
                <p className="text-subheading text-white mb-1">{data.period}&apos;s summary</p>
                <p className="text-micro text-adu-text-muted">Compared with same period last week</p>
              </div>

              {/* Total Sales — Hero Number */}
              <div className="py-6 border-b border-white/15">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-adu-periwinkle" />
                    <span className="text-caption text-adu-text-secondary">Total sales</span>
                  </div>
                  <TrendIndicator value={data.changePercent} />
                </div>
                <div className="text-display text-white">
                  <CurrencyDisplay amount={data.totalSales} />
                </div>
                <SalesMiniBar data={data} />
              </div>

              {/* Sales by Channel */}
              <div className="py-4 border-b border-white/15">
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
              <div className="py-4 border-b border-white/15">
                <h3 className="text-micro text-adu-text-muted mb-3 flex items-center gap-2">
                  <Users className="w-3.5 h-3.5" />
                  Appointments
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/[0.02] p-4">
                    <p className="text-micro text-adu-text-muted mb-1">Total</p>
                    <p className="text-heading text-white">{data.appointmentCount}</p>
                  </div>
                  <div className="bg-white/[0.02] p-4">
                    <p className="text-micro text-adu-text-muted mb-1">Completion</p>
                    <p className="text-heading text-white">{data.completionRate.toFixed(0)}%</p>
                  </div>
                  <div className="bg-white/[0.02] p-4">
                    <p className="text-micro text-adu-text-muted mb-1">Cancelled</p>
                    <p className="text-heading text-adu-warning">{data.cancelledCount}</p>
                  </div>
                  <div className="bg-white/[0.02] p-4">
                    <p className="text-micro text-adu-text-muted mb-1">No-shows</p>
                    <p className="text-heading text-adu-critical">{data.noShowCount}</p>
                  </div>
                </div>
              </div>

              {/* Average Sale */}
              <div className="py-4 border-b border-white/15">
                <InsightRow
                  label="Average sale"
                  value={<CurrencyDisplay amount={data.averageSale} />}
                  change={data.previousAverageSale > 0 ? ((data.averageSale - data.previousAverageSale) / data.previousAverageSale) * 100 : 0}
                />
              </div>

              {/* Payment Methods */}
              {data.salesByMethod.length > 0 && (
                <div className="py-4 border-b border-white/15">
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
                <div className="py-4 border-b border-white/15">
                  <h3 className="text-micro text-adu-text-muted mb-3 flex items-center gap-2">
                    <Scissors className="w-3.5 h-3.5" />
                    Top services
                  </h3>
                  <div className="space-y-0 divide-y divide-white/[0.02]">
                    {data.topServices.map((s, i) => (
                      <div key={s.name} className="flex items-center justify-between py-3">
                        <div className="flex items-center gap-3">
                          <span className="text-micro text-adu-text-muted w-5">{i + 1}</span>
                          <span className="text-caption text-white">{s.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-micro text-adu-text-muted">{s.count}×</span>
                          <span className="text-caption font-medium text-white">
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
                          <span className="text-caption text-white">{s.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-micro text-adu-text-muted">{s.serviceCount} services</span>
                          <span className="text-caption font-medium text-white">
                            <CurrencyDisplay amount={s.revenue} />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </SheetContent>
    </Sheet>
  )
}
