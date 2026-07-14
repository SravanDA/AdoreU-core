"use client"

import { useMemo } from "react"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts"
import { ChartDataPoint } from "../types/reporting.types"
import { formatCurrency, formatNumber } from "@/lib/utils/formatters"
import { GlowCard } from "@/components/ui/glow-card"

interface ReportChartProps {
  data: ChartDataPoint[]
  type: 'sales' | 'staff' | 'services'
}

export function ReportChart({ data, type }: ReportChartProps) {
  const isCurrency = type === 'sales' || type === 'services' || type === 'staff' // Most defaults show revenue

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const val = payload[0].value
      const displayVal = isCurrency ? formatCurrency(val) : formatNumber(val)
      
      return (
        <div className="bg-adu-surface border border-adu-border p-3 rounded-lg shadow-xl">
          <p className="text-adu-text-secondary text-xs mb-1">{label}</p>
          <p className="text-adu-text font-semibold text-lg">{displayVal}</p>
        </div>
      )
    }
    return null
  }

  // Format Y axis labels to be compact
  const formatYAxis = (tickItem: any) => {
    if (tickItem === 0) return "0"
    if (tickItem >= 1000) {
      return (tickItem / 1000).toFixed(tickItem % 1000 === 0 ? 0 : 1) + 'k'
    }
    return tickItem.toString()
  }

  if (!data || data.length === 0) {
    return (
      <GlowCard className="w-full h-[350px] flex items-center justify-center text-adu-text-muted">
        No data available for chart
      </GlowCard>
    )
  }

  return (
    <GlowCard className="w-full h-[350px] p-6 mt-8 rounded-2xl border-adu-border/40 bg-adu-surface/30 backdrop-blur-sm">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 20,
            right: 0,
            left: -20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-adu-border)" vertical={false} />
          <XAxis 
            dataKey="label" 
            stroke="#ffffff40" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
            dy={10}
            // For services, truncate long names
            tickFormatter={(value) => value.length > 12 ? `${value.substring(0, 10)}...` : value}
          />
          <YAxis 
            stroke="#ffffff40" 
            fontSize={12} 
            tickFormatter={formatYAxis}
            tickLine={false}
            axisLine={false}
            dx={-10}
          />
          <Tooltip 
            content={<CustomTooltip />} 
            cursor={{ fill: '#ffffff05' }}
          />
          <Bar 
            dataKey="value" 
            fill="#ccff00" 
            radius={[4, 4, 0, 0]}
            maxBarSize={60}
            animationDuration={1000}
          />
        </BarChart>
      </ResponsiveContainer>
    </GlowCard>
  )
}
