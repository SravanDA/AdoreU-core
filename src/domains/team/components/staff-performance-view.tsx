"use client"

import { useState, useEffect } from "react"
import { StaffROIMatrix } from "@/domains/intelligence/components/staff-roi-matrix"
import { getStaffROIAction } from "@/domains/intelligence/actions/staff-roi.actions"
import { startOfMonth } from "date-fns"
import { AlertCircle, Loader2 } from "lucide-react"

export function StaffPerformanceView() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPerformance = async () => {
      setLoading(true)
      try {
        const dateFrom = startOfMonth(new Date())
        const dateTo = new Date()
        const res = await getStaffROIAction(dateFrom, dateTo)
        if (res.success) {
          setData(res.data)
        } else {
          setError(res.error || "Failed to load performance data")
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
        <h2 className="text-[28px] font-semibold text-white tracking-tight mb-2">Staff Performance</h2>
        <p className="text-[14px] text-adu-text-secondary font-medium tracking-wide">
          Monitor ROI, retail ratio, and retention metrics for your team this month.
        </p>
      </div>
      <StaffROIMatrix data={data} />
    </div>
  )
}
