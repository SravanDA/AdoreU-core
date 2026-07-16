"use client"

import { useState } from "react"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { format, subDays } from "date-fns"
import { FileText, Send, CheckCircle2, Clock, AlertCircle, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { EmptyState } from "@/components/ui/empty-state"

const MOCK_FORMS = [
  {
    id: "f1",
    clientName: "Jane Doe",
    formType: "Laser Hair Removal Consent",
    status: "completed",
    sentAt: subDays(new Date(), 2),
    completedAt: subDays(new Date(), 1),
  },
  {
    id: "f2",
    clientName: "Alice Smith",
    formType: "First-Time Client Intake",
    status: "pending",
    sentAt: subDays(new Date(), 1),
    completedAt: null,
  },
  {
    id: "f3",
    clientName: "John Wayne",
    formType: "Chemical Peel Consent",
    status: "overdue",
    sentAt: subDays(new Date(), 7),
    completedAt: null,
  }
]

export function CustomerFormsView() {
  const [loading, setLoading] = useState(false) // Fake loading

  const columns: DataTableColumn<typeof MOCK_FORMS[0]>[] = [
    {
      id: "formType",
      header: "Form Template",
      accessorKey: "formType",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-adu-surface0 flex items-center justify-center">
            <FileText className="w-4 h-4 text-adu-text-secondary" />
          </div>
          <span className="text-adu-text font-medium">{row.formType}</span>
        </div>
      )
    },
    {
      id: "clientName",
      header: "Client",
      accessorKey: "clientName",
      cell: (row) => <span className="text-adu-text">{row.clientName}</span>
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      cell: (row) => {
        if (row.status === "completed") {
          return <StatusBadge status="active" label="Completed" />
        }
        if (row.status === "overdue") {
          return <StatusBadge status="pending" label="Overdue" />
        }
        return <StatusBadge status="inactive" label="Pending" />
      }
    },
    {
      id: "sentAt",
      header: "Sent",
      accessorKey: "sentAt",
      cell: (row) => <span className="text-adu-text-secondary text-sm">{format(row.sentAt, "MMM d, yyyy")}</span>
    },
    {
      id: "actions",
      header: "",
      accessorKey: "id",
      cell: (row) => (
        <div className="flex justify-end pr-4 gap-2">
          {row.status !== "completed" && (
            <Button variant="outline" size="sm">
              <Send />
              Resend
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem>View Form</DropdownMenuItem>
              <DropdownMenuItem className="text-adu-critical focus:bg-adu-critical/10 focus:text-adu-critical">
                Delete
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
          <h1 className="text-3xl font-light text-adu-text tracking-tight mb-2">Forms & Waivers</h1>
          <p className="text-sm text-adu-text-muted font-light">
            Manage client intake forms, consents, and medical history.
          </p>
        </div>
        <Button>
          <Send />
          Send Form
        </Button>
      </div>

      <div className="flex-1 min-h-0 bg-adu-surface border border-adu-border rounded-[24px] overflow-hidden flex flex-col">
        <div className="flex-1 overflow-auto">
          <DataTable
            columns={columns}
            data={MOCK_FORMS}
            loading={loading}
            keyAccessor={(row) => row.id}
          />
        </div>
      </div>
    </div>
  )
}
