"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { format } from "date-fns"
import { Crown } from "lucide-react"

interface VipLtvListProps {
  data: Array<{
    id: string
    fullName: string
    lifetimeValue: number | string
    totalVisits: number
    lastVisitDate: Date | string | null
    relationshipHealth: string
  }>
}

export function VipLtvList({ data }: VipLtvListProps) {
  return (
    <Card className="col-span-1 md:col-span-2  border-adu-border">
      <CardHeader className="bg-adu-warning/10/50 border-b">
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-adu-warning" />
          <CardTitle className="text-lg font-medium tracking-tight text-adu-warning">VIP Customers by LTV</CardTitle>
        </div>
        <CardDescription>Your most valuable clients based on total lifetime spend</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-adu-surface-hover/50">
            <TableRow>
              <TableHead>Customer Name</TableHead>
              <TableHead className="text-right">Lifetime Value</TableHead>
              <TableHead className="text-right">Total Visits</TableHead>
              <TableHead className="text-right">Last Visit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                  No VIP customer data available.
                </TableCell>
              </TableRow>
            ) : (
              data.map((row) => (
                <TableRow key={row.id} className="hover:bg-adu-surface-hover/50 transition-colors">
                  <TableCell className="font-medium">{row.fullName}</TableCell>
                  <TableCell className="text-right font-medium text-adu-warning">
                    ${Number(row.lifetimeValue).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">{row.totalVisits}</TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {row.lastVisitDate ? format(new Date(row.lastVisitDate), 'MMM d, yyyy') : 'Never'}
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
