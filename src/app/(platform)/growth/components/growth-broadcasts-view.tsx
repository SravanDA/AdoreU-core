"use client"

import { useState } from "react"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { Megaphone, Mail, MessageSquare, MoreHorizontal, Copy, BarChart2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { format, subDays } from "date-fns"

const MOCK_BROADCASTS = [
  {
    id: "bc_1",
    name: "Summer Promo 2026",
    type: "email",
    status: "sent",
    audience: 1205,
    openRate: 48.2,
    clickRate: 12.4,
    scheduledFor: subDays(new Date(), 2),
  },
  {
    id: "bc_2",
    name: "Last Minute Openings - Friday",
    type: "sms",
    status: "sent",
    audience: 450,
    openRate: 98.0,
    clickRate: 22.1,
    scheduledFor: subDays(new Date(), 14),
  },
  {
    id: "bc_3",
    name: "Holiday Gift Guide",
    type: "email",
    status: "scheduled",
    audience: 2100,
    openRate: 0,
    clickRate: 0,
    scheduledFor: new Date(new Date().setDate(new Date().getDate() + 5)),
  }
]

export function GrowthBroadcastsView() {
  const [data] = useState(MOCK_BROADCASTS)

  const columns: DataTableColumn<typeof MOCK_BROADCASTS[0]>[] = [
    {
      id: "name",
      header: "Broadcast Name",
      accessorKey: "name",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded-full bg-adu-surface0 flex items-center justify-center">
            {row.type === "email" ? (
              <Mail className="w-4 h-4 text-adu-text-secondary" />
            ) : (
              <MessageSquare className="w-4 h-4 text-adu-text-secondary" />
            )}
          </div>
          <span className="text-adu-text font-medium text-[15px]">{row.name}</span>
        </div>
      )
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      cell: (row) => (
        <StatusBadge 
          status={row.status === "sent" ? "active" : "pending"} 
          label={row.status === "sent" ? "Sent" : "Scheduled"} 
        />
      )
    },
    {
      id: "date",
      header: "Date",
      accessorKey: "scheduledFor",
      cell: (row) => (
        <span className="text-adu-text-secondary text-sm">
          {format(row.scheduledFor, "MMM d, yyyy")}
        </span>
      )
    },
    {
      id: "audience",
      header: "Recipients",
      accessorKey: "audience",
      cell: (row) => <span className="text-adu-text tabular-nums">{row.audience.toLocaleString()}</span>
    },
    {
      id: "openRate",
      header: "Open Rate",
      accessorKey: "openRate",
      cell: (row) => (
        <span className="text-adu-text tabular-nums">
          {row.status === "sent" ? `${row.openRate.toFixed(1)}%` : "—"}
        </span>
      )
    },
    {
      id: "clickRate",
      header: "Click Rate",
      accessorKey: "clickRate",
      cell: (row) => (
        <span className="text-adu-text tabular-nums">
          {row.status === "sent" ? `${row.clickRate.toFixed(1)}%` : "—"}
        </span>
      )
    },
    {
      id: "actions",
      header: "",
      accessorKey: "id",
      cell: (row) => (
        <div className="flex justify-end pr-4">
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem>
                <BarChart2 className="w-4 h-4 mr-2" />
                <span>View Report</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy className="w-4 h-4 mr-2" />
                <span>Duplicate</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    }
  ]

  return (
    <div className="flex-1 flex flex-col p-8 md:p-12 h-full overflow-hidden">
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div>
          <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight mb-2">Broadcasts</h1>
          <p className="text-sm text-adu-text-muted font-light">
            Send one-off mass emails or SMS updates to your clients.
          </p>
        </div>
        <Button className="rounded-xl">
          <Megaphone className="w-4 h-4" />
          New Broadcast
        </Button>
      </div>

      <div className="flex-1 min-h-0 bg-adu-surface border border-adu-border rounded-xl overflow-hidden flex flex-col">
        <div className="flex-1 overflow-auto">
          <DataTable
            columns={columns}
            data={data}
            loading={false}
            keyAccessor={(row) => row.id}
          />
        </div>
      </div>
    </div>
  )
}
