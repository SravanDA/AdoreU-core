"use client"

// AdoreU — Timesheets View (Fresha 2.0)
// Design: DataTable with clock-in/out status, hours worked, approval flow.
// Fresha pattern: Staff attendance list with inline approve actions.

import { useState, useEffect, useCallback } from "react"
import { listTimesheetsAction, approveTimesheetAction } from "../actions/payroll.actions"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { Clock, CheckCircle, Search } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { ConversationalEmptyState } from "@/components/ui/conversational-empty-state"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

interface TimesheetItem {
  id: string
  date: string
  clockIn: string | null
  clockOut: string | null
  breakMinutes: number
  totalMinutes: number | null
  overtimeMinutes: number
  status: string
  teamMember: { id: string; fullName: string; avatarUrl: string | null; roleLegacy: string | null; roleId: string | null }
}

type TabFilter = "all" | "pending" | "approved"

export function TimesheetsView() {
  const [timesheets, setTimesheets] = useState<TimesheetItem[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<TabFilter>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()

  const fetchData = useCallback(async () => {
    setLoading(true)
    const res = await listTimesheetsAction({ status: tab === "all" ? undefined : tab })
    if (res.success) setTimesheets(res.data as any)
    setLoading(false)
  }, [tab])

  useEffect(() => { fetchData() }, [fetchData])

  async function handleApprove(id: string) {
    const res = await approveTimesheetAction(id)
    if (res.success) {
      toast.success("Timesheet approved")
      fetchData()
    } else {
      toast.error("Failed to approve")
    }
  }

  const filtered = timesheets.filter(ts => {
    if (searchQuery) {
      return ts.teamMember.fullName.toLowerCase().includes(searchQuery.toLowerCase())
    }
    return true
  })

  function formatMinutes(mins: number | null) {
    if (!mins) return "—"
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return `${h}h ${m}m`
  }

  const columns: DataTableColumn<TimesheetItem>[] = [
    {
      id: "staff",
      header: "Team Member",
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-adu-surface-hover flex items-center justify-center text-micro font-semibold text-adu-text shrink-0">
            {row.teamMember.fullName.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-medium text-adu-text">{row.teamMember.fullName}</p>
            <p className="text-micro text-adu-text-muted">{row.teamMember.roleLegacy}</p>
          </div>
        </div>
      ),
    },
    {
      id: "date",
      header: "Date",
      sortable: true,
      cell: (row) => <span className="text-sm text-adu-text">{format(new Date(row.date), "d MMM yyyy")}</span>,
    },
    {
      id: "clockIn",
      header: "Clock In",
      cell: (row) => (
        <span className="text-sm text-adu-text">
          {row.clockIn ? format(new Date(row.clockIn), "HH:mm") : "—"}
        </span>
      ),
    },
    {
      id: "clockOut",
      header: "Clock Out",
      cell: (row) => (
        <span className="text-sm text-adu-text">
          {row.clockOut ? format(new Date(row.clockOut), "HH:mm") : <span className="text-adu-text-muted">Active</span>}
        </span>
      ),
    },
    {
      id: "hours",
      header: "Hours",
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => (
        <span className="text-sm font-semibold text-adu-text">{formatMinutes(row.totalMinutes)}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => {
        const config: Record<string, { variant: string; label: string }> = {
          pending: { variant: "warning", label: "Pending" },
          approved: { variant: "success", label: "Approved" },
          rejected: { variant: "critical", label: "Rejected" },
          auto_approved: { variant: "info", label: "Auto" },
        }
        const c = config[row.status] || config.pending
        return <StatusBadge status={row.status} label={c.label} />
      },
    },
    {
      id: "actions",
      header: "",
      className: "w-24 text-right",
      cell: (row) => row.status === "pending" ? (
        <Button
          onClick={() => handleApprove(row.id)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[20px] text-micro font-semibold text-green-400 border border-green-400/20 bg-green-400/5 hover:bg-green-400/15 transition-colors"
        >
          <CheckCircle className="w-3 h-3" />
          Approve
        </Button>
      ) : null,
    },
  ]

  const TABS = [
    { id: "all" as const, label: "All" },
    { id: "pending" as const, label: "Pending" },
    { id: "approved" as const, label: "Approved" },
  ]

  return (
    <div className="w-full min-h-full">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-adu-text">Timesheets</h1>
            <p className="text-sm text-adu-text-muted mt-1">{timesheets.length} entries</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-4">
          {TABS.map(t => (
            <Button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "px-4 py-2 rounded-[20px] text-sm transition-all",
                tab === t.id ? "bg-adu-surface-hover text-adu-text font-medium" : "text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover"
              )}
            >
              {t.label}
            </Button>
          ))}
        </div>

        {/* Search */}
        <div className="mb-4">
          <div className="relative max-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search Team Member..."
              className="w-full h-9 pl-9 pr-3 rounded-[20px] bg-adu-surface border border-adu-border text-sm text-adu-text placeholder:text-adu-text-muted outline-none focus:border-adu-border transition-colors"
            />
          </div>
        </div>

        {/* Table */}
        <div className="border border-adu-border bg-adu-surface rounded-[16px] overflow-hidden">
          <DataTable
            columns={columns}
            data={filtered}
            keyAccessor={(row) => row.id}
            loading={loading}
            emptyMessage="No timesheets found"
            emptyState={
              <ConversationalEmptyState
                title="No timesheets recorded"
                description="Staff clock-in and clock-out records will appear here for your approval."
                icon={<Clock className="w-5 h-5" />}
                actionLabel="View Team Hub"
                onAction={() => router.push('/platform/team')}
              />
            }
            pageSize={20}
          />
        </div>
      </div>
    </div>
  )
}
