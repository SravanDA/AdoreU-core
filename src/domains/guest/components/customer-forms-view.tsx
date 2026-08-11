"use client"

import { useState, useEffect } from "react"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { format } from "date-fns"
import { FileText, Send, CheckCircle2, Clock, AlertCircle, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { listAllConsultationsAction } from "../actions/consultation.actions"
import { toast } from "sonner"

export function CustomerFormsView() {
  const [forms, setForms] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const res = await listAllConsultationsAction()
      if (res.success) {
        setForms(res.data)
      } else {
        toast.error("Failed to load forms")
      }
      setLoading(false)
    }
    load()
  }, [])

  const columns: DataTableColumn<any>[] = [
    {
      id: "formType",
      header: "Form Template",
      accessorKey: "formType",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded-full bg-adu-surface0 flex items-center justify-center">
            <FileText className="w-4 h-4 text-adu-text-secondary" />
          </div>
          <span className="text-adu-text font-medium">{row.template?.name || "General Intake"}</span>
        </div>
      )
    },
    {
      id: "clientName",
      header: "Client",
      accessorKey: "clientName",
      cell: (row) => <span className="text-adu-text">{row.customer?.fullName}</span>
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      cell: (row) => {
        if (row.status === "completed") {
          return <StatusBadge status="active" label="Completed" />
        }
        if (row.status === "expired" || row.status === "archived") {
          return <StatusBadge status="pending" label="Overdue" />
        }
        return <StatusBadge status="inactive" label={row.status === "draft" ? "Pending" : "In Progress"} />
      }
    },
    {
      id: "sentAt",
      header: "Sent",
      accessorKey: "createdAt",
      cell: (row) => <span className="text-adu-text-secondary text-sm">{format(new Date(row.createdAt), "MMM d, yyyy")}</span>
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
              <Button variant="ghost" size="icon" className="h-10 w-10">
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
          <h1 className="text-xl tracking-tight font-light text-adu-text tracking-tight mb-2">Forms & Waivers</h1>
          <p className="text-sm text-adu-text-muted font-light">
            Manage client intake forms, consents, and medical history.
          </p>
        </div>
        <Button>
          <Send />
          Send Form
        </Button>
      </div>

      <div className="flex-1 min-h-0 bg-adu-surface border border-adu-border rounded-[12px] overflow-hidden flex flex-col">
        <div className="flex-1 overflow-auto">
          <DataTable
            columns={columns}
            data={forms}
            loading={loading}
            keyAccessor={(row) => row.id}
          />
        </div>
      </div>
    </div>
  )
}
