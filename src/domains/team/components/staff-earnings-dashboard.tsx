"use client"

import { useState, useEffect } from "react"
import { getStaffCommissionDashboardAction } from "@/domains/revenue/actions/payroll.actions"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { RefreshCw, TrendingUp, Sparkles, Scissors, ShoppingBag } from "lucide-react"

interface Props {
  staffId: string
}

export function StaffEarningsDashboard({ staffId }: Props) {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    async function load() {
      try {
        const res = await getStaffCommissionDashboardAction(staffId)
        if (res.success) {
          setData(res.data)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [staffId])

  if (loading) {
    return (
      <div className="bg-adu-surface border border-adu-border rounded-[12px] p-6 flex items-center justify-center min-h-[200px]">
        <RefreshCw className="w-5 h-5 text-adu-text/20 animate-spin" />
      </div>
    )
  }

  if (!data) return null

  // Progress computation
  let progressPercentage = 100
  if (data.nextTier) {
    const currentRev = data.thisMonthRevenue || 0
    const nextThresh = data.nextTier.threshold
    
    // Just to make the bar visually make sense, if they are at 0, it's 0%
    if (nextThresh > 0) {
      progressPercentage = Math.min(100, (currentRev / nextThresh) * 100)
    }
  }

  return (
    <div className="bg-adu-surface border border-adu-border rounded-[12px] p-6 relative overflow-hidden">
      {/* Decorative gradient blob */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-adu-success/10 blur-[50px] rounded-full pointer-events-none" />
      
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-micro font-medium text-adu-text-muted uppercase tracking-tight flex items-center gap-2">
          <TrendingUp className="w-3.5 h-3.5" />
          My Earnings
        </h2>
        {data.currentRate > 0 && (
          <span className="text-micro px-2 py-0.5 rounded-[12px] bg-adu-success/10 text-adu-success/70 font-medium border border-adu-success/20">
            {data.currentRate}% Active Rate
          </span>
        )}
      </div>
      
      <div className="mb-6">
        <p className="text-caption text-adu-text-secondary mb-1">This Week</p>
        <p className="text-[32px] leading-none font-medium text-adu-text tracking-tight">
          <CurrencyDisplay amount={data.thisWeekEarnings} />
        </p>
      </div>

      {data.nextTier && (
        <div className="mb-6 bg-adu-background border border-adu-border p-4 rounded-[16px]">
          <div className="flex justify-between items-end mb-2">
            <div>
              <p className="text-micro font-medium text-adu-text flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3 h-3 text-adu-success/70" />
                Unlock {data.nextTier.rate}% Commission
              </p>
              <p className="text-caption2 text-adu-text-secondary">
                <CurrencyDisplay amount={data.revenueToNextTier} /> more in revenue needed
              </p>
            </div>
            <p className="text-micro font-medium text-adu-text-muted">
              {Math.round(progressPercentage)}%
            </p>
          </div>
          
          <div className="h-2 bg-adu-surface-hover rounded-full overflow-hidden">
            <div 
              className="h-full bg-adu-success/10 rounded-full transition-all duration-1000 ease-out relative"
              style={{ width: `${progressPercentage}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/30" />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 mt-2">
        <div className="flex items-center gap-3 p-3 rounded-[12px] bg-foreground/[0.02] border border-transparent">
          <div className="w-5 h-5 rounded-[8px] bg-adu-accent/10 flex items-center justify-center shrink-0">
            <Scissors className="w-4 h-4 text-adu-accent/70" />
          </div>
          <div>
            <p className="text-micro text-adu-text-muted font-medium mb-0.5">Services</p>
            <p className="text-caption font-medium text-adu-text"><CurrencyDisplay amount={data.serviceEarnings} /></p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-[12px] bg-foreground/[0.02] border border-transparent">
          <div className="w-5 h-5 rounded-[8px] bg-adu-warning/10 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-4 h-4 text-adu-warning/70" />
          </div>
          <div>
            <p className="text-micro text-adu-text-muted font-medium mb-0.5">Retail</p>
            <p className="text-caption font-medium text-adu-text"><CurrencyDisplay amount={data.productEarnings} /></p>
          </div>
        </div>
      </div>
    </div>
  )
}
