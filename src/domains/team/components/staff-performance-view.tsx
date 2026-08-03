"use client"

import { useState, useEffect } from "react"
import { StaffROIMatrix } from "@/domains/intelligence/components/staff-roi-matrix"
import { StaffROIChart } from "@/domains/intelligence/components/staff-roi-chart"
import { DailyLeaderHeatmap } from "@/domains/intelligence/components/daily-leader-heatmap"
import { RevenueShareChart } from "@/domains/intelligence/components/revenue-share-chart"
import { getStaffROIAction, getDailyTopPerformersAction } from "@/domains/intelligence/actions/staff-roi.actions"
import { startOfMonth } from "date-fns"
import { AlertCircle, Loader2 } from "lucide-react"

export function StaffPerformanceView() {
  const [data, setData] = useState<any[]>([])
  const [dailyData, setDailyData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPerformance = async () => {
      setLoading(true)
      try {
        const dateFrom = startOfMonth(new Date())
        const dateTo = new Date()
        
        const [res, dailyRes] = await Promise.all([
          getStaffROIAction(dateFrom, dateTo),
          getDailyTopPerformersAction(dateFrom, dateTo)
        ])
        
        if (res.success && dailyRes.success) {
          setData(res.data)
          setDailyData(dailyRes.data)
        } else {
          const errMessage = (!res.success && res.error) 
            ? res.error 
            : (!dailyRes.success && dailyRes.error) 
              ? dailyRes.error 
              : "Failed to load performance data"
          setError(errMessage)
        }
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchPerformance()
  }, [])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-adu-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 rounded-[24px] bg-adu-surface border border-adu-border flex items-start gap-4 m-8">
        <AlertCircle className="w-5 h-5 text-adu-warning mt-0.5" />
        <div>
          <h3 className="font-semibold text-adu-text">Error loading performance data</h3>
          <p className="text-adu-text-secondary mt-1">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className="text-[28px] font-semibold text-foreground tracking-tight mb-2">Staff Performance</h2>
        <p className="text-[14px] text-adu-text-secondary font-medium tracking-wide">
          Monitor ROI, retail ratio, and retention metrics for your team this month.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <StaffROIChart data={data} />
        <DailyLeaderHeatmap data={dailyData} staffData={data} />
        <RevenueShareChart data={data} />
      </div>

      <StaffROIMatrix data={data} />
    </div>
  )
}
