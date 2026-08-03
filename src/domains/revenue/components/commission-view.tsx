// AdoreU — Commission Tracking View
// Design: Staff-centric commission dashboard with payroll-ready views.
// Fresha parity: Commission reports per staff member.
// AdoreU enhancement: Clean summary cards, inline mark-as-paid.

"use client"

import { useState, useEffect, useCallback } from "react"
import { Users, DollarSign, Clock, CheckCircle, Search, ChevronDown, X, Download } from "lucide-react"

import { format, subDays, startOfMonth } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import {
  getCommissionDashboardAction,
  markCommissionsPaidAction,
  type StaffCommissionSummary,
  type CommissionEntry
} from "@/domains/revenue/actions/commission.actions"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { exportToCsv } from "@/domains/intelligence/utils/csv-export"

type DatePreset = "7days" | "30days" | "month" | "all"

function getDateRange(preset: DatePreset): { startDate?: string; endDate?: string } {
  const today = new Date()
  switch (preset) {
    case "7days":
      return { startDate: format(subDays(today, 7), "yyyy-MM-dd"), endDate: format(today, "yyyy-MM-dd") }
    case "30days":
      return { startDate: format(subDays(today, 30), "yyyy-MM-dd"), endDate: format(today, "yyyy-MM-dd") }
    case "month":
      return { startDate: format(startOfMonth(today), "yyyy-MM-dd"), endDate: format(today, "yyyy-MM-dd") }
    default:
      return {}
  }
}

export function CommissionView() {
  const [staffSummaries, setStaffSummaries] = useState<StaffCommissionSummary[]>([])
  const [entries, setEntries] = useState<CommissionEntry[]>([])
  const [totals, setTotals] = useState<{ total: number; pending: number; paid: number; staffCount: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [datePreset, setDatePreset] = useState<DatePreset>("month")
  const [selectedStaff, setSelectedStaff] = useState<string | null>(null)
  const [view, setView] = useState<"staff" | "entries">("staff")

  const fetchData = useCallback(async () => {
    setLoading(true)
    const dates = getDateRange(datePreset)
    const res = await getCommissionDashboardAction({
      ...dates,
      staffId: selectedStaff || undefined
    })
    if (res.success) {
      setStaffSummaries(res.data.staffSummaries)
      setEntries(res.data.entries)
      setTotals(res.data.totals)
    }
    setLoading(false)
  }, [datePreset, selectedStaff])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  async function handleMarkPaid(staffId: string) {
    const today = format(new Date(), "yyyy-MM-dd")
    const res = await markCommissionsPaidAction(staffId, today)
    if (res.success) {
      toast.success(`${res.data.count} commissions marked as paid`)
      fetchData()
    } else {
      toast.error("Failed to mark commissions as paid")
    }
  }

  function handleExportCsv() {
    if (view === "staff") {
      exportToCsv(
        staffSummaries.map(s => ({
          "Staff": s.staffName,
          "Services": s.serviceCount,
          "Products": s.productCount,
          "Total Earned": s.totalEarned,
          "Pending Payout": s.pendingAmount,
          "Paid Out": s.paidAmount
        })),
        `Commission-Summary-${format(new Date(), "yyyy-MM-dd")}`
      )
    } else {
      exportToCsv(
        entries.map(e => ({
          "Date": format(new Date(e.createdAt), "yyyy-MM-dd"),
          "Staff": e.staffName,
          "Item": e.itemName || "",
          "Invoice": e.invoiceNumber || "",
          "Status": e.status,
          "Amount": e.amount
        })),
        `Commission-Entries-${format(new Date(), "yyyy-MM-dd")}`
      )
    }
    toast.success("CSV Downloaded")
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 px-4 md:px-12 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-heading text-adu-text">Commissions</h1>
          <p className="text-caption text-adu-text-secondary mt-1">staff earnings and payroll tracking</p>
        </div>
      </div>

      {/* Summary Cards */}
      {totals && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <div className="bg-adu-surface border border-adu-border p-5">
            <p className="text-micro text-adu-text-muted mb-1">Total Commissions</p>
            <p className="text-heading text-adu-text"><CurrencyDisplay amount={totals.total} /></p>
          </div>
          <div className="bg-adu-surface border border-adu-border p-5">
            <p className="text-micro text-adu-text-muted mb-1">Pending Payout</p>
            <p className="text-heading text-adu-warning"><CurrencyDisplay amount={totals.pending} /></p>
          </div>
          <div className="bg-adu-surface border border-adu-border p-5">
            <p className="text-micro text-adu-text-muted mb-1">Paid Out</p>
            <p className="text-heading text-adu-positive"><CurrencyDisplay amount={totals.paid} /></p>
          </div>
          <div className="bg-adu-surface border border-adu-border p-5">
            <p className="text-micro text-adu-text-muted mb-1">staffs</p>
            <p className="text-heading text-adu-text">{totals.staffCount}</p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-0 bg-adu-surface border border-adu-border">
          {([
            { value: "7days", label: "7 days" },
            { value: "30days", label: "30 days" },
            { value: "month", label: "This month" },
            { value: "all", label: "All time" }
          ] as { value: DatePreset; label: string }[]).map(preset => (
            <Button
              key={preset.value}
              onClick={() => setDatePreset(preset.value)}
              className={cn(
                "px-3 py-2 text-micro font-semibold uppercase tracking-widest transition-colors",
                datePreset === preset.value ? "bg-adu-surface-hover text-adu-text" : "text-adu-text-muted hover:text-adu-text"
              )}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0 bg-adu-surface border border-adu-border">
            <Button
              onClick={() => { setView("staff"); setSelectedStaff(null) }}
              className={cn(
                "px-3 py-2 text-micro font-semibold uppercase tracking-widest transition-colors",
                view === "staff" ? "bg-adu-surface-hover text-adu-text" : "text-adu-text-muted hover:text-adu-text"
              )}
            >
              By staff
            </Button>
            <Button
              onClick={() => setView("entries")}
              className={cn(
                "px-3 py-2 text-micro font-semibold uppercase tracking-widest transition-colors",
                view === "entries" ? "bg-adu-surface-hover text-adu-text" : "text-adu-text-muted hover:text-adu-text"
              )}
            >
              All Entries
            </Button>
          </div>
          <Button
            variant="outline"
            onClick={handleExportCsv}
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span className="text-micro font-semibold uppercase tracking-widest">Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-20 bg-adu-surface animate-pulse" />
            ))}
          </div>
        ) : view === "staff" ? (
          /* staff Summary Cards */
          staffSummaries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Users className="w-10 h-10 text-adu-text-muted mb-4" />
              <p className="text-body text-adu-text-muted">No commission data for this period</p>
            </div>
          ) : (
            <div className="space-y-3">
              {staffSummaries.map((staff, i) => (
                <div
                  key={staff.staffId}
                 
                 
                 
                  className="bg-adu-surface border border-adu-border p-6 hover:bg-adu-surface-hover transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-subheading text-adu-text">{staff.staffName}</h3>
                      <p className="text-micro text-adu-text-muted mt-0.5">
                        {staff.serviceCount} services · {staff.productCount} products
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-heading text-adu-text"><CurrencyDisplay amount={staff.totalEarned} /></p>
                      <p className="text-micro text-adu-text-muted">Total earned</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    {/* Pending */}
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-adu-warning" />
                      <span className="text-caption text-adu-warning">
                        <CurrencyDisplay amount={staff.pendingAmount} />
                      </span>
                      <span className="text-micro text-adu-text-muted">pending</span>
                    </div>

                    {/* Paid */}
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-adu-positive" />
                      <span className="text-caption text-adu-positive">
                        <CurrencyDisplay amount={staff.paidAmount} />
                      </span>
                      <span className="text-micro text-adu-text-muted">paid</span>
                    </div>

                    {/* Actions */}
                    <div className="ml-auto flex items-center gap-2">
                      <Button
                        onClick={() => { setSelectedStaff(staff.staffId); setView("entries") }}
                        className="text-micro font-semibold uppercase tracking-widest text-adu-text-secondary hover:text-adu-text transition-colors px-3 py-1.5 border border-adu-border"
                      >
                        View Details
                      </Button>
                      {staff.pendingAmount > 0 && (
                        <Button
                          onClick={() => handleMarkPaid(staff.staffId)}
                          className="text-micro font-semibold uppercase tracking-widest text-adu-positive hover:text-adu-text transition-colors px-3 py-1.5 bg-adu-positive-muted"
                        >
                          Mark All Paid
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          /* Entries Table */
          entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-body text-adu-text-muted">No entries for this period</p>
            </div>
          ) : (
            <>
              {selectedStaff && (
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-micro text-adu-text-muted">Filtered by:</span>
                  <span className="text-micro text-adu-text bg-adu-surface-hover px-2 py-1">
                    {entries[0]?.staffName}
                  </span>
                  <Button
                    onClick={() => setSelectedStaff(null)}
                    className="text-adu-text-muted hover:text-adu-text"
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
              <div className="overflow-hidden border border-adu-border rounded-[20px] bg-transparent">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-adu-border bg-adu-surface">
                    <th className="text-left px-5 py-4 text-micro font-semibold uppercase tracking-widest text-adu-text-muted border-r border-adu-border last:border-r-0">Date</th>
                    <th className="text-left px-5 py-4 text-micro font-semibold uppercase tracking-widest text-adu-text-muted border-r border-adu-border last:border-r-0">staff</th>
                    <th className="text-left px-5 py-4 text-micro font-semibold uppercase tracking-widest text-adu-text-muted hidden md:table-cell border-r border-adu-border last:border-r-0">Item</th>
                    <th className="text-left px-5 py-4 text-micro font-semibold uppercase tracking-widest text-adu-text-muted hidden md:table-cell border-r border-adu-border last:border-r-0">Invoice</th>
                    <th className="text-center px-5 py-4 text-micro font-semibold uppercase tracking-widest text-adu-text-muted border-r border-adu-border last:border-r-0">Status</th>
                    <th className="text-right px-5 py-4 text-micro font-semibold uppercase tracking-widest text-adu-text-muted border-r border-adu-border last:border-r-0">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry, i) => (
                    <tr
                      key={entry.id}
                     
                     
                     
                      className="border-b border-adu-border last:border-b-0 hover:bg-adu-surface-hover transition-colors"
                    >
                      <td className="px-5 py-4 border-r border-adu-border last:border-r-0">
                        <span className="text-caption text-adu-text">{format(new Date(entry.createdAt), "dd MMM yyyy")}</span>
                      </td>
                      <td className="px-5 py-4 border-r border-adu-border last:border-r-0">
                        <span className="text-caption text-adu-text">{entry.staffName}</span>
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell border-r border-adu-border last:border-r-0">
                        <span className="text-caption text-adu-text-secondary">{entry.itemName || "-"}</span>
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell border-r border-adu-border last:border-r-0">
                        <span className="text-caption text-adu-text-secondary font-mono">{entry.invoiceNumber || "-"}</span>
                      </td>
                      <td className="px-5 py-4 text-center border-r border-adu-border last:border-r-0">
                        <span className={cn(
                          "inline-flex items-center px-2 py-0.5 text-micro font-semibold uppercase tracking-widest",
                          entry.status === "paid" ? "bg-adu-positive-muted text-adu-positive" :
                          entry.status === "pending" ? "bg-adu-warning-muted text-adu-warning" :
                          "bg-adu-surface text-adu-text-muted"
                        )}>
                          {entry.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right border-r border-adu-border last:border-r-0">
                        <span className="text-caption font-medium text-adu-text"><CurrencyDisplay amount={entry.amount} /></span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </>
          )
        )}
      </div>
    </div>
  )
}
