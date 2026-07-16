"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface StaffMatrixProps {
  data: Array<{
    staffId: string
    staffName: string
    totalRevenue: number
    retailRatio: number
    retentionRate: number
  }>
}

export function StaffROIMatrix({ data }: StaffMatrixProps) {
  return (
    <Card className="col-span-1 md:col-span-2 shadow-none border-adu-border bg-adu-surface rounded-[24px] overflow-hidden">
      <CardHeader className="bg-white/[0.02] border-b border-adu-border p-6">
        <CardTitle className="text-h3 font-semibold tracking-tight text-adu-text">Staff Performance Matrix</CardTitle>
        <CardDescription className="text-adu-text-secondary mt-1">ROI, Retail-to-Service, and Retention Metrics</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-white/[0.02]">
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
                <TableRow key={row.staffId} className="hover:bg-white/[0.02] border-adu-border transition-colors">
                  <TableCell className="font-medium text-adu-text">{row.staffName}</TableCell>
                  <TableCell className="text-right text-adu-text">${row.totalRevenue.toFixed(2)}</TableCell>
                  <TableCell className="text-right text-adu-text">{row.retailRatio.toFixed(1)}%</TableCell>
                  <TableCell className="text-right text-adu-text">{row.retentionRate.toFixed(1)}%</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
