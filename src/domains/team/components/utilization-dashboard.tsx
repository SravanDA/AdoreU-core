"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Users, Clock, ArrowUpRight, TrendingUp, CalendarCheck, ShoppingBag } from "lucide-react"

export function UtilizationDashboard() {
  const staffMetrics = [
    { name: "Sarah Jenkins", role: "Senior Stylist", utilization: 88, rph: 1250, prebook: 65, retail: 12 },
    { name: "Michael Chen", role: "Master Colorist", utilization: 92, rph: 1800, prebook: 80, retail: 18 },
    { name: "Emma Woods", role: "Junior Stylist", utilization: 45, rph: 600, prebook: 30, retail: 5 },
    { name: "David Kim", role: "Massage Therapist", utilization: 75, rph: 900, prebook: 55, retail: 2 }
  ]

  const getUtilizationColor = (val: number) => {
    if (val >= 80) return "bg-green-500"
    if (val >= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-light text-adu-text tracking-tight mb-2">Staff Utilization</h2>
          <p className="text-adu-text-secondary text-sm">Measure productivity, retention, and revenue generation.</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <Card className="rounded-[20px] shadow-sm border-adu-border bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-adu-text-secondary">Avg Utilization</CardTitle>
            <Clock className="h-4 w-4 text-adu-text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">75%</div>
            <p className="text-xs text-green-500 font-medium mt-1">
              Optimal (60-80%)
            </p>
          </CardContent>
        </Card>
        
        <Card className="rounded-[20px] shadow-sm border-adu-border bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-adu-text-secondary">Avg Revenue / Hr</CardTitle>
            <TrendingUp className="h-4 w-4 text-adu-text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹1,137</div>
            <p className="text-xs text-green-500 font-medium mt-1">
              +12% this month
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-[20px] shadow-sm border-adu-border bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-adu-text-secondary">Pre-book Rate</CardTitle>
            <CalendarCheck className="h-4 w-4 text-adu-text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">57%</div>
            <p className="text-xs text-adu-text-muted mt-1">
              Target: 60%
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-[20px] shadow-sm border-adu-border bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-adu-text-secondary">Retail Attachment</CardTitle>
            <ShoppingBag className="h-4 w-4 text-adu-text-muted" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">9.2%</div>
            <p className="text-xs text-red-500 font-medium mt-1">
              Needs improvement
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="bg-white border border-adu-border rounded-[24px] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-adu-border flex justify-between items-center">
          <h3 className="font-semibold text-adu-text text-lg">Team Performance</h3>
        </div>
        <div className="p-0">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-adu-border bg-adu-surface/50">
                <th className="px-6 py-4 text-xs font-semibold text-adu-text-secondary uppercase tracking-widest">Staff Member</th>
                <th className="px-6 py-4 text-xs font-semibold text-adu-text-secondary uppercase tracking-widest w-1/3">Utilization</th>
                <th className="px-6 py-4 text-xs font-semibold text-adu-text-secondary uppercase tracking-widest">Rev / Hr</th>
                <th className="px-6 py-4 text-xs font-semibold text-adu-text-secondary uppercase tracking-widest">Pre-book</th>
                <th className="px-6 py-4 text-xs font-semibold text-adu-text-secondary uppercase tracking-widest">Retail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-adu-border">
              {staffMetrics.map((staff, i) => (
                <tr key={i} className="hover:bg-adu-surface/30 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-adu-text">{staff.name}</p>
                    <p className="text-xs text-adu-text-secondary">{staff.role}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <span className="w-12 font-medium tabular-nums">{staff.utilization}%</span>
                      <Progress 
                        value={staff.utilization} 
                        className="h-2 flex-1"
                        indicatorClassName={getUtilizationColor(staff.utilization)}
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium tabular-nums">
                    ₹{staff.rph.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 font-medium tabular-nums">
                    {staff.prebook}%
                  </td>
                  <td className="px-6 py-4 font-medium tabular-nums">
                    {staff.retail}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
