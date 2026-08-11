"use client"

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useCurrency } from "@/lib/currency"

interface StaffROIChartProps {
  data: Array<{
    staffId: string
    staffName: string
    totalRevenue: number
    retailRatio: number
    retentionRate: number
  }>
}

export function StaffROIChart({ data }: StaffROIChartProps) {
  const formatCurrency = useCurrency()

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-adu-surface border border-adu-border p-3 rounded-xl ">
          <p className="text-foreground font-medium mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm mb-1">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-adu-text-secondary">{entry.name}:</span>
              <span className="text-foreground font-medium tabular-nums">
                {entry.dataKey === "totalRevenue" 
                  ? formatCurrency(entry.value) 
                  : `${entry.value.toFixed(1)}%`}
              </span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  // Filter out users with 0 revenue to keep the chart clean, unless data is very small
  const chartData = data.filter(d => d.totalRevenue > 0 || d.retailRatio > 0)

  if (chartData.length === 0) {
    return null; // Don't render the chart if there is absolutely no performance data
  }

  const totalRevenue = chartData.reduce((sum, d) => sum + d.totalRevenue, 0)
  
  // Find max for background bar height mapping if needed, Recharts handles this automatically with background prop on Bar

  return (
    <Card className="h-full  border-adu-border bg-adu-surface rounded-[12px] overflow-hidden flex flex-col">
      <div className="p-6 pb-0 flex flex-col gap-1">
        <span className="text-adu-text-secondary text-sm font-medium">Total Team Revenue</span>
        <span className="text-xl tracking-tight font-normal tracking-tight text-foreground">
          {formatCurrency(totalRevenue)}+
        </span>
      </div>
      <CardContent className="p-6 flex-1 flex flex-col justify-end relative">
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData.slice(0, 7)} margin={{ top: 0, right: 0, bottom: 0, left: 0 }} barCategoryGap="40%">
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
              <Bar 
                dataKey="totalRevenue" 
                name="Total Revenue" 
                fill="var(--adu-rose)" // AdoreU pink
                radius={100}
                background={{ fill: 'color-mix(in srgb, var(--adu-tint) 4%, transparent)', radius: 100 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        
        <div className="flex justify-between items-center mt-3 px-2">
          <span className="text-[10px] text-adu-text-secondary font-medium tracking-tight uppercase">
            {chartData[0]?.staffName.split(' ')[0]}
          </span>
          <span className="text-[10px] text-adu-text-secondary font-medium tracking-tight uppercase">
            {chartData[Math.min(chartData.length - 1, 6)]?.staffName.split(' ')[0]}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
