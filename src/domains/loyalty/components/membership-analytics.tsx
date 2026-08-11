"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, CreditCard, TrendingUp, RefreshCcw } from "lucide-react"

export function MembershipAnalytics() {
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState({
    activeMembers: 0,
    mrr: 0,
    churnRate: 0,
    utilization: 0
  })

  useEffect(() => {
    async function loadData() {
      // Hardcoded workspace for prototype, or fetch from context
      const workspaceId = "ws_test_123"
      
      const { getMembershipAnalyticsAction } = await import("../actions/membership.actions")
      const result = await getMembershipAnalyticsAction(workspaceId)
      
      if (result.success && result.data) {
        setAnalytics(result.data)
      }
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) {
    return <div className="h-40 bg-adu-surface animate-pulse rounded-[12px]"></div>
  }

  return (
    <div className="grid grid-cols-4 gap-4 mb-8">
      <Card className="rounded-[12px] shadow-subtle border-adu-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-adu-text-secondary">Active Members</CardTitle>
          <Users className="h-4 w-4 text-adu-text-muted" />
        </CardHeader>
        <CardContent>
          <div className="text-lg tracking-tight font-medium">{analytics.activeMembers}</div>
          <p className="text-xs text-adu-success font-medium mt-1">
            +12 this month
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-[12px] shadow-subtle border-adu-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-adu-text-secondary">Monthly Recurring Revenue (MRR)</CardTitle>
          <CreditCard className="h-4 w-4 text-adu-text-muted" />
        </CardHeader>
        <CardContent>
          <div className="text-lg tracking-tight font-medium">₹{analytics.mrr.toLocaleString()}</div>
          <p className="text-xs text-adu-success font-medium mt-1">
            +8.4% from last month
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-[12px] shadow-subtle border-adu-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-adu-text-secondary">Churn Rate</CardTitle>
          <TrendingUp className="h-4 w-4 text-adu-text-muted" />
        </CardHeader>
        <CardContent>
          <div className="text-lg tracking-tight font-medium">{analytics.churnRate}%</div>
          <p className="text-xs text-adu-success font-medium mt-1">
            -0.2% from last month
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-[12px] shadow-subtle border-adu-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-adu-text-secondary">Benefit Utilization</CardTitle>
          <RefreshCcw className="h-4 w-4 text-adu-text-muted" />
        </CardHeader>
        <CardContent>
          <div className="text-lg tracking-tight font-medium">{analytics.utilization}%</div>
          <p className="text-xs text-adu-text-muted mt-1">
            of credits/services used
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
