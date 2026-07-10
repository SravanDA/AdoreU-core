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

export function SalesListView({ initialFilters = {} }: { initialFilters?: SalesListFilters }) {
  const [items, setItems] = useState<SalesListItem[]>([])
  const [summary, setSummary] = useState({ count: 0, totalRevenue: 0, totalDiscount: 0, totalTax: 0, totalTips: 0, netRevenue: 0 })
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<SalesListFilters>(initialFilters)
  const [searchQuery, setSearchQuery] = useState("")
  const [staffOptions, setStaffOptions] = useState<{ id: string; fullName: string }[]>([])
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const loadData = useCallback(async () => {
    setLoading(true)
    const res = await getSalesListAction({ ...filters, search: searchQuery })
    if (res.success) {
      setItems(res.data.items)
      setSummary(res.data.summary)
    }
    setLoading(false)
  }, [filters, searchQuery])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    getSalesFilterOptionsAction().then(res => {
      if (res.success) setStaffOptions(res.data.staff)
    })
  }, [])

  const columns: DataTableColumn<SalesListItem>[] = [
    {
      id: "ref",
      header: "Ref #",
      sortable: true,
      accessorKey: "ref",
      cell: (row) => (
        <span className="text-body2 font-mono text-white">#{row.ref}</span>
      ),
    },
    {
      id: "customer",
      header: "Customer",
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-adu-surface text-caption1 text-adu-text-secondary">
              {row.clientName?.charAt(0)?.toUpperCase() || "?"}
            </AvatarFallback>
          </Avatar>
          <span className="text-body2 text-white truncate max-w-[150px]">
            {row.clientName || "Walk-In"}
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
        <CurrencyDisplay amount={row.grandTotal} className="text-subtitle2 text-white" />
      ),
    },
  ]

  return (
    <div className="w-full min-h-full">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-h6 text-white">Sales</h1>
            <p className="text-body2 text-adu-text-muted mt-1">
              {summary.count} transaction{summary.count !== 1 ? "s" : ""}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button className="flex items-center gap-2 px-5 py-2.5 rounded-full font-button2 bg-white/5 hover:bg-white/10 transition-colors ! ! !" />
              }
            >
              Options
              <ChevronDown className="w-4 h-4 opacity-50" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="bg-black border border-white/15 text-white rounded-[24px] shadow-2xl p-2"
            >
              <DropdownMenuItem className="px-3 py-2 text-body2 cursor-pointer rounded-[20px] focus:bg-white/[0.04]">
                <Download className="w-4 h-4 mr-2 opacity-60" />
                Export CSV
              </DropdownMenuItem>
              <DropdownMenuItem className="px-3 py-2 text-sm cursor-pointer rounded-[20px] focus:bg-white/[0.04]">
                <Download className="w-4 h-4 mr-2 opacity-60" />
                Export Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <SummaryCard label="Total Sales" value={<CurrencyDisplay amount={summary.totalRevenue} className="text-2xl font-bold text-white" />} />
          <SummaryCard label="Transactions" value={<span className="text-2xl font-bold text-white">{summary.count}</span>} />
          <SummaryCard label="Total Discount" value={<CurrencyDisplay amount={summary.totalDiscount} className="text-2xl font-bold text-adu-text-secondary" />} />
          <SummaryCard label="Total Tips" value={<CurrencyDisplay amount={summary.totalTips} className="text-2xl font-bold text-adu-text-secondary" />} />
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
              className="w-full h-10 pl-11 pr-4 rounded-[12px] bg-transparent border border-white/15 text-body text-white placeholder:text-adu-text-muted outline-none focus:border-white/30 transition-colors"
            />
          </div>

          <div className="relative">
            <select
              value={filters.status || "all"}
              onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}
              className="h-10 pl-5 pr-10 rounded-[12px] bg-transparent border border-white/15 text-body text-white outline-none appearance-none cursor-pointer hover:border-white/30 transition-colors"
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
              className="h-10 pl-5 pr-10 rounded-[12px] bg-transparent border border-white/15 text-body text-white outline-none appearance-none cursor-pointer hover:border-white/30 transition-colors"
            >
              <option value="">All staff</option>
              {staffOptions.map(s => (
                <option key={s.id} value={s.id}>{s.fullName}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted pointer-events-none" />
          </div>

          <div className="flex items-center gap-2 bg-transparent border border-white/15 rounded-[12px] h-10">
            <input
              type="date"
              value={filters.startDate || ""}
              onChange={(e) => setFilters(f => ({ ...f, startDate: e.target.value || undefined }))}
              className="h-full px-3 rounded-[12px] bg-transparent border-none text-body text-white outline-none cursor-pointer"
            />
            <span className="text-white/40 text-caption font-medium">to</span>
            <input
              type="date"
              value={filters.endDate || ""}
              onChange={(e) => setFilters(f => ({ ...f, endDate: e.target.value || undefined }))}
              className="h-full px-3 rounded-[12px] bg-transparent border-none text-body text-white outline-none cursor-pointer"
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-transparent border border-white/15 rounded-[24px] overflow-hidden p-2">
          <DataTable
            columns={columns}
            data={items}
            keyAccessor={(row) => row.id}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            loading={loading}
            emptyMessage="No sales found"
            emptyState={
              <ConversationalEmptyState
                title="No sales logged yet"
                description="Your daily sales and checkout records will appear here once you process your first transaction."
                icon={<CreditCard className="w-5 h-5" />}
                actionLabel="New Checkout"
                onAction={() => window.dispatchEvent(new CustomEvent('open-quick-sale'))}
              />
            }
            pageSize={25}
          />
        </div>
      </div>
    </div>
  )
}

function SummaryCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-transparent border border-white/15 p-6 rounded-[24px]">
      <p className="text-micro font-bold uppercase tracking-widest text-white/50 mb-3">{label}</p>
      {value}
    </div>
  )
}
