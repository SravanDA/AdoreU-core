"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { CurrencyDisplay } from "@/components/ui/currency-display"

interface StaffMatrixProps {
  data: Array<{
    staffId: string
    staffName: string
    avatarUrl: string | null
    totalRevenue: number
    retailRatio: number
    retentionRate: number
  }>
}

export function StaffROIMatrix({ data }: StaffMatrixProps) {
  return (
    <Card className="col-span-1 md:col-span-2  border-adu-border bg-adu-surface rounded-[24px] overflow-hidden">
      <CardHeader className="bg-foreground/[0.02] border-b border-adu-border p-6">
        <CardTitle className="text-h3 font-semibold tracking-tight text-adu-text">Staff Performance Matrix</CardTitle>
        <CardDescription className="text-adu-text-secondary mt-1">ROI, Retail-to-Service, and Retention Metrics</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-foreground/[0.02]">
            <TableRow className="border-adu-border hover:bg-transparent">
              <TableHead className="text-adu-text-secondary font-medium">Staff Member</TableHead>
              <TableHead className="text-right text-adu-text-secondary font-medium">Total Revenue</TableHead>
              <TableHead className="text-right text-adu-text-secondary font-medium">Retail %</TableHead>
              <TableHead className="text-right text-adu-text-secondary font-medium">Retention %</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow className="border-adu-border hover:bg-transparent">
                <TableCell colSpan={4} className="text-center h-24 text-adu-text-secondary">
                  No performance data found for the selected period.
                </TableCell>
              </TableRow>
            ) : (
              data.map((row) => (
                <TableRow key={row.staffId} className="hover:bg-foreground/[0.02] border-adu-border transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={row.avatarUrl || undefined} />
                        <AvatarFallback className="bg-adu-secondary text-adu-text text-xs">
                          {row.staffName.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-adu-text">{row.staffName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="font-medium text-foreground tabular-nums">
                      <CurrencyDisplay amount={row.totalRevenue} />
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-foreground/5 overflow-hidden hidden sm:block">
                        <div 
                          className="h-full bg-blue-500 rounded-full" 
                          style={{ width: `${Math.min(row.retailRatio, 100)}%` }}
                        />
                      </div>
                      <span className="text-adu-text tabular-nums w-12 text-right">
                        {row.retailRatio.toFixed(1)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-foreground/5 overflow-hidden hidden sm:block">
                        <div 
                          className="h-full bg-emerald-500 rounded-full" 
                          style={{ width: `${Math.min(row.retentionRate, 100)}%` }}
                        />
                      </div>
                      <span className="text-adu-text tabular-nums w-12 text-right">
                        {row.retentionRate.toFixed(1)}%
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
