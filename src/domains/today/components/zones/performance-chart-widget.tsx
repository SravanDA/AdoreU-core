"use client"

import { cn } from "@/lib/utils"
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Maximize2, TrendingUp } from "lucide-react"

import { MoreVertical } from "lucide-react"

interface PerformanceChartWidgetProps {
  className?: string
  data?: Array<{ time: string, revenue: number, bookings: number }>
}

export function PerformanceChartWidget({ className, data = [] }: PerformanceChartWidgetProps) {
  return (
    <div className={cn("flex flex-col bg-card border border-border rounded-xl p-6 h-full w-full", className)}>
      <div className="flex items-start justify-between mb-8">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-medium text-foreground tracking-tight">Today's Revenue</h3>
          <span className="text-sm text-muted-foreground">vs average performance</span>
          <div className="flex items-baseline gap-3 mt-3">
            <h2 className="text-3xl font-bold text-foreground tracking-tight">₹18,200</h2>
            <span className="text-[13px] font-medium text-emerald-500">+12%</span>
          </div>
        </div>
        
        <button className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-full hover:bg-muted/20">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 w-full min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--adu-text)" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="var(--adu-text)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="time" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'var(--adu-text-secondary)', fontSize: 12 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'var(--adu-text-secondary)', fontSize: 12 }}
              tickFormatter={(value) => `₹${value / 1000}k`}
              dx={-10}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'var(--adu-surface)', 
                borderColor: 'var(--adu-border)',
                borderRadius: '16px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                color: 'var(--adu-text)'
              }}
              itemStyle={{ color: 'var(--adu-text)', fontWeight: 500 }}
              labelStyle={{ color: 'var(--adu-text-secondary)', marginBottom: '4px' }}
              cursor={{ stroke: 'var(--adu-border)', strokeWidth: 1, strokeDasharray: '4 4' }}
              formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Revenue']}
            />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stroke="var(--adu-text)" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorRevenue)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function PerformanceChartWidgetSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("bg-card border border-border rounded-xl p-6 h-full w-full animate-pulse", className)}>
      <div className="flex flex-col gap-2 mb-8">
        <div className="w-48 h-6 rounded bg-muted" />
        <div className="w-32 h-4 rounded bg-muted/60 mt-1" />
        <div className="w-40 h-10 rounded bg-muted mt-3" />
      </div>
      <div className="w-full h-[220px] bg-muted/50 rounded-xl" />
    </div>
  )
}
