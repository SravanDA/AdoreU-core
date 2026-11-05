// AdoreU — Sales List View (Fresha 2.0 Redesign)
// Design: Fresha-style data table with filters row, summary cards, and transaction detail.
// Columns: Reference #, Customer, Staff, Date, Status, Total

"use client"

import { useState, useEffect, useCallback } from "react"
import { Search, Download, ChevronDown } from "lucide-react"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import {
  getSalesListAction,
  getSalesFilterOptionsAction,
  type SalesListItem,
  type SalesListFilters,
} from "@/domains/revenue/actions/sales-list.actions"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { format } from "date-fns"
import { ConversationalEmptyState } from "@/components/ui/conversational-empty-state"
import { CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Banknote } from "lucide-react"
import { TransactionWorkspaceSheet } from "./transaction-workspace-sheet"
import { InvoiceDetailDrawer } from "./invoice-detail-drawer"
import { CashDrawerDialog } from "./cash-drawer-dialog"

export function SalesListView({ initialFilters = {} }: { initialFilters?: SalesListFilters }) {
  const [items, setItems] = useState<SalesListItem[]>([])
  const [summary, setSummary] = useState({ count: 0, totalRevenue: 0, totalDiscount: 0, totalTax: 0, totalTips: 0, netRevenue: 0 })
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<SalesListFilters>(initialFilters)
  const [searchQuery, setSearchQuery] = useState("")
  const [staffOptions, setStaffOptions] = useState<{ id: string; fullName: string }[]>([])
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const [debouncedSearch, setDebouncedSearch] = useState("")

  const [workspaceOpen, setWorkspaceOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [cashDrawerOpen, setCashDrawerOpen] = useState(false)
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const loadData = useCallback(async () => {
    setLoading(true)
    const res = await getSalesListAction({ ...filters, search: debouncedSearch })
    if (res.success) {
      setItems(res.data.items)
      setSummary(res.data.summary)
    }
    setLoading(false)
  }, [filters, debouncedSearch])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    getSalesFilterOptionsAction().then(res => {
      if (res.success) setStaffOptions(res.data.staff)
    })
  }, [])

  const handleDownload = () => {
    const headers = ["Ref", "Customer", "Staff", "Date", "Status", "Total"]
    const rows = items.map(i => [
      i.ref,
      i.clientName || "Quick Sale",
      i.staffName || "—",
      format(new Date(i.date), "dd MMM yyyy, hh:mm a"),
      i.status,
      i.grandTotal.toString()
    ])
    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `sales-export-${format(new Date(), "yyyy-MM-dd")}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const columns: DataTableColumn<SalesListItem>[] = [
    {
      id: "ref",
      header: "Ref #",
      sortable: true,
      accessorKey: "ref",
      cell: (row) => (
        <span className="text-body2 font-mono text-adu-text">#{row.ref}</span>
      ),
    },
    {
      id: "customer",
      header: "Customer",
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar className="w-5 h-5">
            <AvatarFallback className="bg-adu-surface text-caption1 text-adu-text-secondary">
              {row.clientName?.charAt(0)?.toUpperCase() || "?"}
            </AvatarFallback>
          </Avatar>
          <span className="text-body2 text-adu-text truncate max-w-[150px]">
            {row.clientName || "Quick Sale"}
          </span>
        </div>
      ),
    },
    {
      id: "staff",
      header: "staff",
      sortable: true,
      cell: (row) => (
        <span className="text-body2 text-adu-text-secondary truncate max-w-[120px]">
          {row.staffName || "—"}
        </span>
      ),
    },
    {
      id: "date",
      header: "Date",
      sortable: true,
      accessorKey: "date",
      cell: (row) => (
        <span className="text-body2 text-adu-text-secondary">
          {format(new Date(row.date), "d MMM yyyy, h:mma")}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortable: true,
      accessorKey: "status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: "total",
      header: "Total",
      sortable: true,
      accessorKey: "grandTotal",
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => (
        <CurrencyDisplay amount={row.grandTotal} className="text-subtitle2 text-adu-text" />
      ),
    },
  ]

  return (
    <div className="w-full min-h-full">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-h6 text-adu-text">Sales</h1>
            <p className="text-body2 text-adu-text-muted mt-1">
              {summary.count} transaction{summary.count !== 1 ? "s" : ""}
            </p>
          </div>
          {/* Actions */}
          <div className="flex items-center gap-3">
            <Button variant="outline" className="border-adu-border hover:bg-adu-surface-hover rounded-full text-emerald-400 border-emerald-500/20" onClick={() => setCashDrawerOpen(true)}>
              <Banknote className="w-4 h-4 mr-2" />
              Cash Drawer
            </Button>
            <Button variant="outline" className="border-adu-border hover:bg-adu-surface-hover rounded-full" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button variant="outline" className="border-adu-border hover:bg-adu-surface-hover hover:text-coral-red rounded-full" onClick={() => setWorkspaceOpen(true)}>
              Refund
            </Button>
            <Button className="rounded-full" onClick={() => setWorkspaceOpen(true)}>
              New Sale
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <SummaryCard label="Total Sales" value={<CurrencyDisplay amount={summary.totalRevenue} className="text-lg tracking-tight font-medium text-adu-text" />} />
          <SummaryCard label="Transactions" value={<span className="text-lg tracking-tight font-medium text-adu-text">{summary.count}</span>} />
          <SummaryCard label="Total Discount" value={<CurrencyDisplay amount={summary.totalDiscount} className="text-lg tracking-tight font-medium text-adu-text-secondary" />} />
          <SummaryCard label="Total Tips" value={<CurrencyDisplay amount={summary.totalTips} className="text-lg tracking-tight font-medium text-adu-text-secondary" />} />
        </div>

        {/* Filters Bar */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sales..."
              className="w-full h-10 pl-11 pr-4 rounded-xl bg-transparent border border-adu-border text-body text-adu-text placeholder:text-adu-text-muted outline-none focus:border-adu-border transition-colors"
            />
          </div>

          <div className="relative">
            <select
              value={filters.status || "all"}
              onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
              className="h-10  border-adu-border text-body text-adu-text outline-none appearance-none cursor-pointer hover:border-adu-border transition-colors"
            >
              <option value="all">All statuses</option>
              <option value="paid">Completed</option>
              <option value="refunded">Refunded</option>
              <option value="voided">Voided</option>
              <option value="partially_paid">Partial</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={filters.staffId || ""}
              onChange={(e) => setFilters(f => ({ ...f, staffId: e.target.value || undefined }))}
              className="h-10  border-adu-border text-body text-adu-text outline-none appearance-none cursor-pointer hover:border-adu-border transition-colors"
            >
              <option value="">All staff</option>
              {staffOptions.map(s => (
                <option key={s.id} value={s.id}>{s.fullName}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted pointer-events-none" />
          </div>

          <div className="flex items-center gap-2 bg-transparent border border-adu-border rounded-xl h-10 px-2" style={{ colorScheme: 'dark' }}>
            <input
              type="date"
              value={filters.startDate || ""}
              onChange={(e) => setFilters(f => ({ ...f, startDate: e.target.value || undefined }))}
              className="h-full bg-transparent border-none text-body text-adu-text outline-none cursor-pointer"
            />
            <span className="text-adu-text-muted text-caption font-medium">to</span>
            <input
              type="date"
              value={filters.endDate || ""}
              onChange={(e) => setFilters(f => ({ ...f, endDate: e.target.value || undefined }))}
              className="h-full bg-transparent border-none text-body text-adu-text outline-none cursor-pointer"
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="p-2">
          <DataTable
            columns={columns}
            data={items}
            keyAccessor={(row) => row.id}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            loading={loading}
            emptyMessage="No sales found"
            onRowClick={(row) => {
              setSelectedInvoiceId(row.id)
              setDetailOpen(true)
            }}
            emptyState={
              <ConversationalEmptyState
                title="No sales logged yet"
                description="Your daily sales and checkout records will appear here once you process your first transaction."
                icon={<CreditCard className="w-5 h-5" />}
                actionLabel="New Checkout"
                onAction={() => setWorkspaceOpen(true)}
              />
            }
            pageSize={25}
          />
        </div>
      </div>

      <TransactionWorkspaceSheet 
        open={workspaceOpen} 
        onOpenChange={setWorkspaceOpen}
        onComplete={() => {
          setWorkspaceOpen(false)
          loadData()
        }}
      />
      
      <InvoiceDetailDrawer 
        open={detailOpen}
        onOpenChange={setDetailOpen}
        invoiceId={selectedInvoiceId}
      />

      <CashDrawerDialog
        open={cashDrawerOpen}
        onOpenChange={setCashDrawerOpen}
      />
    </div>
  )
}

function SummaryCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-transparent border border-adu-border p-6 rounded-xl">
      <p className="text-micro font-medium uppercase tracking-tight text-adu-text-secondary mb-3">{label}</p>
      {value}
    </div>
  )
}
