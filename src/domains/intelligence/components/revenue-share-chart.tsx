"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Sector } from "recharts"
import { useCurrency } from "@/lib/currency"

interface RevenueShareProps {
  data: Array<{
    staffId: string
    staffName: string
    totalRevenue: number
  }>
}

const COLORS = [
  "var(--primary)", // blue-500
  "var(--adu-positive)", // emerald-500
  "var(--adu-critical)", // rose-500
  "var(--adu-warning)", // amber-500
  "var(--primary)", // purple-500
  "var(--adu-sky)", // cyan-500
  "var(--adu-rose)", // pink-500
  "var(--adu-warning)"  // orange-500
]

export function RevenueShareChart({ data }: RevenueShareProps) {
  const formatCurrency = useCurrency()
  
  // Filter out those with 0 revenue
  const chartData = data
    .filter(d => d.totalRevenue > 0)
    .map(d => ({ ...d, equalAngle: 1 })) // Dummy value to make all slice angles equal
  
  if (chartData.length === 0) {
    return (
      <Card className="h-full  border-adu-border bg-adu-surface rounded-[12px] overflow-hidden">
        <CardHeader className="bg-foreground/[0.02] border-b border-adu-border p-6">
          <CardTitle className="text-h4 font-medium tracking-tight text-adu-text">Revenue Share</CardTitle>
          <CardDescription className="text-adu-text-secondary mt-1">Market share among staff</CardDescription>
        </CardHeader>
        <CardContent className="p-6 flex items-center justify-center min-h-[250px]">
          <span className="text-adu-text-secondary text-sm">No revenue data available</span>
        </CardContent>
      </Card>
    )
  }

  const totalRevenue = data.reduce((sum, d) => sum + d.totalRevenue, 0)
  const topEarner = data.reduce((max, d) => d.totalRevenue > max.totalRevenue ? d : max, data[0] || { totalRevenue: 0, staffName: 'N/A' })
  const topShare = totalRevenue > 0 ? (topEarner.totalRevenue / totalRevenue) : 0
  const topSharePercent = (topShare * 100).toFixed(0) + '%'

  // Data for the donut: 1 value for the filled part, 1 for the empty part
  const pieData = [
    { name: 'Top Earner', value: topShare, fill: 'var(--adu-positive)' }, // emerald-500
    { name: 'Other', value: 1 - topShare, fill: 'transparent' }
  ]

  return (
    <Card className="h-full  border-adu-border bg-adu-surface rounded-[12px] overflow-hidden flex flex-col">
      <div className="p-6 pb-0 flex flex-col gap-1">
        <span className="text-adu-text-secondary text-sm font-medium">Top Earner Share</span>
        <span className="text-xl tracking-tight font-normal tracking-tight text-foreground">
          {topSharePercent}
        </span>
      </div>
      <CardContent className="p-6 flex-1 flex flex-col justify-end relative">
        {/* Background Track drawn with absolute positioning SVG */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none mt-10">
          <svg width="220" height="220" viewBox="0 0 220 220">
            <circle cx="110" cy="110" r="90" fill="none" stroke="color-mix(in srgb, var(--adu-tint) 4%, transparent)" strokeWidth="24" />
          </svg>
        </div>

        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={78}
                outerRadius={102}
                startAngle={90}
                endAngle={-270}
                dataKey="value"
                stroke="none"
                cornerRadius={12}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-10">
          <span className="text-lg tracking-tight font-normal tracking-tight text-foreground mt-4">{topSharePercent}</span>
          <span className="text-[10px] text-adu-text-secondary font-medium tracking-tight uppercase mt-1">
            {topEarner.staffName.split(' ')[0]}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
