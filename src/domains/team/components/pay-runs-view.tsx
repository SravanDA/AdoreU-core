"use client"

// AdoreU — Pay Runs View (Fresha 2.0)
// Design: Pay run list with summary cards, create/approve/mark-paid workflow.
// Fresha pattern: Payroll processing with period-based batches.

import { useState, useEffect, useCallback } from "react"
import { listPayRunsAction, createPayRunAction, approvePayRunAction, markPayRunPaidAction } from "../actions/payroll.actions"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, DollarSign, Users, Calendar } from "lucide-react"
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

interface PayRunItem {
  id: string
  periodStart: string
  periodEnd: string
  status: string
  totalGrossPay: unknown
  totalNetPay: unknown
  totalCommissions: unknown
  totalTips: unknown
  processedAt: string | null
  _count: { lineItems: number }
}

export function PayRunsView() {
  const [payRuns, setPayRuns] = useState<PayRunItem[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)

  // Form
  const [periodStart, setPeriodStart] = useState(() => format(startOfMonth(new Date()), "yyyy-MM-dd"))
  const [periodEnd, setPeriodEnd] = useState(() => format(endOfMonth(new Date()), "yyyy-MM-dd"))
  const [creating, setCreating] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const res = await listPayRunsAction()
    if (res.success) setPayRuns(res.data as any)
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  async function handleCreate() {
    setCreating(true)
    const res = await createPayRunAction({ periodStart, periodEnd })
    setCreating(false)
    if (res.success) {
      toast.success("Pay run created")
      setCreateOpen(false)
      fetchData()
    } else {
      toast.error(res.error || "Failed to create")
    }
  }

  async function handleApprove(id: string) {
    const res = await approvePayRunAction(id)
    if (res.success) { toast.success("Pay run approved"); fetchData() }
    else toast.error("Failed")
  }

  async function handleMarkPaid(id: string) {
    const res = await markPayRunPaidAction(id)
    if (res.success) { toast.success("Marked as paid"); fetchData() }
    else toast.error("Failed")
  }

  // Summary
  const totalPaid = payRuns.filter(p => p.status === "paid").reduce((s, p) => s + Number(p.totalNetPay), 0)
  const pendingCount = payRuns.filter(p => p.status === "draft" || p.status === "processing").length

  const columns: DataTableColumn<PayRunItem>[] = [
    {
      id: "period",
      header: "Pay Period",
      sortable: true,
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-adu-text">
            {format(new Date(row.periodStart), "d MMM")} – {format(new Date(row.periodEnd), "d MMM yyyy")}
          </p>
          <p className="text-micro text-adu-text-muted">{row._count.lineItems} Team Member members</p>
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortable: true,
      cell: (row) => {
        const config: Record<string, { variant: string; label: string }> = {
          draft: { variant: "neutral", label: "Draft" },
          processing: { variant: "info", label: "Processing" },
          approved: { variant: "warning", label: "Approved" },
          paid: { variant: "success", label: "Paid" },
          cancelled: { variant: "critical", label: "Cancelled" },
        }
        const c = config[row.status] || config.draft
        return <StatusBadge status={row.status} label={c.label} />
      },
    },
    {
      id: "commissions",
      header: "Commissions",
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => <CurrencyDisplay amount={Number(row.totalCommissions)} className="text-sm text-adu-text" />,
    },
    {
      id: "tips",
      header: "Tips",
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => <CurrencyDisplay amount={Number(row.totalTips)} className="text-sm text-adu-text" />,
    },
    {
      id: "netPay",
      header: "Net Pay",
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => <CurrencyDisplay amount={Number(row.totalNetPay)} className="text-sm font-semibold text-adu-text" />,
    },
    {
      id: "actions",
      header: "",
      className: "w-32 text-right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1">
          {row.status === "draft" && (
            <Button onClick={() => handleApprove(row.id)} className="px-2.5 py-1 rounded-[20px] text-micro font-semibold text-blue-400 border border-blue-400/20 bg-blue-400/5 hover:bg-blue-400/15 transition-colors">
              Approve
            </Button>
          )}
          {row.status === "approved" && (
            <Button onClick={() => handleMarkPaid(row.id)} className="px-2.5 py-1 rounded-[20px] text-micro font-semibold text-green-400 border border-green-400/20 bg-green-400/5 hover:bg-green-400/15 transition-colors">
              Mark Paid
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="w-full min-h-full">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-adu-text">Pay Runs</h1>
            <p className="text-sm text-adu-text-muted mt-1">
              {payRuns.length} pay run{payRuns.length !== 1 ? "s" : ""}
              {pendingCount > 0 && <span className="text-amber-400 ml-2">· {pendingCount} pending</span>}
            </p>
          </div>
          <Button
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-2 h-9 px-4 rounded-[20px] text-sm font-semibold text-adu-text-inverse bg-adu-neon text-white border-transparent hover:opacity-90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New pay run
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-adu-surface border border-adu-border rounded-[16px] p-4">
            <p className="text-xs text-adu-text-muted mb-1">Total Paid Out</p>
            <CurrencyDisplay amount={totalPaid} className="text-lg font-semibold text-adu-text" />
          </div>
          <div className="bg-adu-surface border border-adu-border rounded-[16px] p-4">
            <p className="text-xs text-adu-text-muted mb-1">Pay Runs</p>
            <p className="text-lg font-semibold text-adu-text">{payRuns.length}</p>
          </div>
          <div className="bg-adu-surface border border-adu-border rounded-[16px] p-4">
            <p className="text-xs text-adu-text-muted mb-1">Pending</p>
            <p className="text-lg font-semibold text-amber-400">{pendingCount}</p>
          </div>
        </div>

        {/* Table */}
        <div className="border border-adu-border bg-adu-surface rounded-[16px] overflow-hidden">
          <DataTable
            columns={columns}
            data={payRuns}
            keyAccessor={row => row.id}
            loading={loading}
            emptyMessage="No pay runs yet"
            pageSize={15}
          />
        </div>
      </div>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="bg-adu-background border border-adu-border text-adu-text max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">Create pay run</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <p className="text-sm text-adu-text-muted">
              This will aggregate all approved timesheets, commissions, and tips for the selected period.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-adu-text-muted uppercase tracking-wider">Period start</Label>
                <Input type="date" value={periodStart} onChange={e => setPeriodStart(e.target.value)} className="mt-1 bg-adu-surface border-adu-border" />
              </div>
              <div>
                <Label className="text-xs text-adu-text-muted uppercase tracking-wider">Period end</Label>
                <Input type="date" value={periodEnd} onChange={e => setPeriodEnd(e.target.value)} className="mt-1 bg-adu-surface border-adu-border" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => setCreateOpen(false)} className="px-4 py-2 text-sm text-adu-text-secondary border border-adu-border rounded-[20px] hover:bg-adu-surface-hover transition-colors">Cancel</Button>
              <Button onClick={handleCreate} disabled={creating} className="font-semibold hover:opacity-90 transition-colors disabled:opacity-50 !">
                {creating ? "Creating..." : "Create pay run"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
