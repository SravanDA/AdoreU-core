"use client"

// AdoreU — Customer List View (Fresha 1:1 Redesign)
import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { listCustomersAction } from "../actions/customer.actions"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CustomerModal } from "./customer-modal"
import type { CustomerSummary, CustomerListFilters } from "../types/customer.types"
import { Search, ChevronDown, Settings2, ArrowDownUp, X, Sparkles, Users } from "lucide-react"
import { format } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"
import { ConversationalEmptyState } from "@/components/ui/conversational-empty-state"
import { ClientRecallSentinelDialog } from "./client-recall-sentinel-dialog"

const SUB_NAV = [
  { id: "clients-list", label: "Clients list" },
  { id: "client-segments", label: "Client segments" },
  { id: "client-loyalty", label: "Client loyalty" }
]

export function CustomerListView() {
  const router = useRouter()
  const [customers, setCustomers] = useState<CustomerSummary[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<CustomerListFilters>({ segment: "all" })
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [recallDialogOpen, setRecallDialogOpen] = useState(false)
  const [editId, setEditId] = useState<string | undefined>(undefined)
  const [activeTab, setActiveTab] = useState("clients-list")
  const [debouncedSearch, setDebouncedSearch] = useState("")

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const loadData = useCallback(async () => {
    setLoading(true)
    const res = await listCustomersAction({ ...filters, search: debouncedSearch })
    if (res.success) {
      setCustomers(res.data.customers)
      setTotal(res.data.total)
    }
    setLoading(false)
  }, [filters, debouncedSearch])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleExportCsv = () => {
    const headers = ["Client Name", "Email", "Mobile Number", "Sales", "Created At"]
    const rows = customers.map(c => [
      c.fullName,
      c.email || "",
      c.phone || "",
      c.lifetimeValue?.toString() || "0",
      format(new Date(c.createdAt), "dd MMM yyyy")
    ])
    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `clients_export_${format(new Date(), "yyyy-MM-dd")}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const columns: DataTableColumn<CustomerSummary>[] = [
    {
      id: "name",
      header: "Client name",
      sortable: true,
      accessorKey: "fullName",
      cell: (row) => (
        <div 
          className="flex items-center gap-4 py-1.5 cursor-pointer group"
          onClick={() => router.push('/customers/' + row.id)}
        >
          <Avatar className="w-6 h-6 ring-1 ring-white/10 group-hover:ring-white/20 transition-all">
            <AvatarImage src={undefined} />
            <AvatarFallback>{row.fullName || "guest"}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-adu-text group-hover:text-adu-text transition-colors">{row.fullName}</span>
            <span className="text-xs text-adu-text-muted mt-0.5">{row.email || "-"}</span>
          </div>
        </div>
      ),
    },
    {
      id: "phone",
      header: "Mobile number",
      sortable: true,
      accessorKey: "phone",
      cell: (row) => <span className="text-sm text-adu-text-secondary tabular-nums">{row.phone || "-"}</span>,
    },
    {
      id: "reviews",
      header: "Reviews",
      sortable: false,
      accessorKey: "id",
      cell: () => <span className="text-sm text-adu-text-muted">-</span>,
    },
    {
      id: "sales",
      header: "Sales",
      sortable: true,
      accessorKey: "lifetimeValue",
      cell: (row) => (
        <span className="text-sm text-adu-text tabular-nums tracking-tight font-medium">
          <CurrencyDisplay amount={row.lifetimeValue} />
        </span>
      ),
    },
    {
      id: "created",
      header: "Created at",
      sortable: true,
      accessorKey: "createdAt",
      cell: (row) => <span className="text-sm text-adu-text-secondary">{format(new Date(row.createdAt), "dd MMM yyyy")}</span>,
    },
  ]

  return (
    <div className="flex h-full bg-adu-background">

      {/* Main Content */}
      <div className="flex-1 flex flex-col px-8 md:px-12 py-8 overflow-y-auto hide-scrollbar max-w-[1200px]">
        
        {activeTab === "clients-list" && (
          <>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight">Clients list</h1>
                  <div className="bg-adu-surface0 text-adu-text text-xs font-medium px-2.5 py-1 rounded-full border border-adu-border">
                    {total}
                  </div>
                </div>
                <p className="text-sm text-adu-text-muted font-light">
                  View, add, edit and delete your client's details. <a href="#" className="text-adu-text hover:underline underline-offset-4 ml-1">Learn more</a>
                </p>
              </div>
              <div className="flex items-center gap-3">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="outline" className="border-adu-border hover:bg-adu-surface-hover hover:text-adu-text transition-colors font-medium gap-2 rounded-full" />
                    }
                  >
                    Options
                    <ChevronDown className="w-4 h-4 opacity-50" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-adu-surface border border-adu-border text-adu-text rounded-xl w-48 p-2">
                    <DropdownMenuItem onClick={handleExportCsv} className="px-3 py-2.5 text-sm cursor-pointer rounded-xl hover:bg-adu-surface-hover transition-colors">
                      Export CSV
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      // Excel export just triggers CSV for now since CSV opens in Excel
                      handleExportCsv()
                    }} className="px-3 py-2.5 text-sm cursor-pointer rounded-xl hover:bg-adu-surface-hover transition-colors">
                      Export Excel
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button variant="outline" className="border-adu-border hover:bg-adu-surface-hover hover:text-adu-text transition-colors font-medium gap-2 rounded-full">
                  Import
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setRecallDialogOpen(true)}
                  className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 font-medium gap-1.5 rounded-full"
                >
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Recall Sentinel
                </Button>
                <Button 
                  className="hover:opacity-90 text-adu-text-inverse tracking-tight font-medium active:scale-95 transition-all rounded-full" 
                  onClick={() => setAddDialogOpen(true)} 
                > 
                  Add 
                </Button> 
              </div> 
            </div> 
            
            
            {/* Toolbar */} 
            <div className="flex items-center justify-between mb-6"> 
              <div className="flex items-center gap-3"> 
                <div className="relative w-[320px]"> 
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text/30" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, email or phone..."
                    className="w-full h-10 pl-10 pr-4 rounded-xl bg-adu-surface border border-adu-border text-sm text-adu-text placeholder:text-adu-text/30 outline-none focus:border-adu-border focus:bg-adu-surface-hover transition-all"
                  />
                </div>
                <Button variant="outline" className="h-10 border-adu-border hover:bg-adu-surface-hover text-adu-text-secondary hover:text-adu-text font-medium gap-2 transition-colors rounded-full"> 
                  <Settings2 className="w-4 h-4 opacity-50" />
                  Filters
                </Button>
              </div>
              
              <Button variant="outline" className="h-10 border-adu-border hover:bg-adu-surface-hover text-adu-text-secondary hover:text-adu-text font-medium gap-2 transition-colors rounded-full"> 
                Created at (newest first) 
                <ArrowDownUp className="w-3.5 h-3.5 opacity-50" />
              </Button>
            </div>

            {/* Data Table */}
            <div className="mt-2">
              <DataTable
                columns={columns}
                data={customers}
                keyAccessor={(row) => row.id}
                selectable
                selectedIds={selectedIds}
                onSelectionChange={setSelectedIds}
                onRowClick={(row) => router.push(`/customers/${row.id}`)}
                loading={loading}
                emptyMessage="No clients found"
                emptyState={
                  <ConversationalEmptyState
                    title="No clients yet"
                    description="Your guest list is ready for your first client. Add a guest manually to get started."
                    actionLabel="Add Guest"
                    onAction={() => setAddDialogOpen(true)}
                    icon={<Users className="w-5 h-5" />}
                  />
                }
                pageSize={25}
              />
            </div>
            
            <div className="text-center text-caption text-adu-text-muted mt-6">
              Viewing <span className="font-medium text-adu-text">1 - {customers.length}</span> of <span className="font-medium text-adu-text">{total}</span> results
            </div>
          </>
        )}

        {activeTab === "client-segments" && (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-[28px] font-medium text-adu-text tracking-tight">Client segments</h1>
                  <div className="bg-adu-background text-adu-text text-caption2 font-medium px-2 py-0.5 rounded-full border border-adu-border">
                    11
                  </div>
                </div>
                <p className="text-body text-adu-text-muted mt-1">
                  Create and manage automated segments you can easily use across the Fresha platform including marketing tools, reporting, and calendar. <a href="#" className="text-primary hover:underline">Learn more</a>
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" className="border-adu-border bg-transparent hover:bg-adu-surface-hover text-body font-medium gap-2 rounded-full"> Options <ChevronDown className="w-4 h-4 opacity-70" />
                </Button>
                <Button 
                  className="hover:opacity-90 text-body font-medium rounded-full" > Add </Button> </div> </div> <div className="flex items-center justify-between mb-6"> <div className="flex items-center gap-4"> <Button className="text-body font-medium bg-adu-surface0 rounded-full">Standard</Button> <Button className="text-body font-medium rounded-full hover:">Custom</Button> </div> <div className="relative w-[240px]"> <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
                <input
                  type="text"
                  placeholder="Search by name"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-transparent border border-adu-border text-body text-adu-text placeholder:text-adu-text-muted outline-none focus:border-adu-border"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {[
                { name: "New clients", desc: "Clients added in the last 30 days", count: 3, icon: "User", color: "bg-adu-accent" },
                { name: "Recent clients", desc: "Clients with appointments in the last 30 days", count: 1, icon: "Calendar", color: "bg-adu-accent" },
                { name: "First visit", desc: "Clients with no appointments in the past, and with appointments in the future", count: 0, icon: "Store", color: "bg-adu-success" },
                { name: "Loyal clients", desc: "Clients with 2 or more sales in the last 5 months", count: 1, icon: "Crown", color: "bg-adu-accent" },
                { name: "Lapsed clients", desc: "Clients with 3 or more sales in the last 12 months, and with no sales in the last 2 months", count: 0, icon: "Clock", color: "bg-adu-critical" },
              ].map((seg, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-adu-border bg-adu-surface hover:bg-adu-surface-hover transition-colors cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${seg.color}`}>
                      <div className="w-5 h-5 bg-adu-surface0 rounded-full" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-subheading font-medium text-adu-text">{seg.name}</span>
                        <span className="text-micro font-medium text-adu-text bg-adu-surface0 px-2 py-0.5 rounded-full">{seg.count}</span>
                      </div>
                      <span className="text-caption text-adu-text-muted mt-0.5 block">{seg.desc}</span>
                    </div>
                  </div>
                  <Button variant="outline" className="border-adu-border bg-transparent hover:bg-adu-surface-hover text-caption font-medium gap-1 rounded-full"> Actions <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <CustomerModal 
        open={addDialogOpen} 
        onOpenChange={setAddDialogOpen} 
        onSuccess={loadData} 
      />

      {editId && (
        <CustomerModal 
          open={!!editId} 
          onOpenChange={(open) => { if (!open) setEditId(undefined) }} 
          customerId={editId}
          onSuccess={loadData} 
        />
      )}

      <ClientRecallSentinelDialog
        open={recallDialogOpen}
        onOpenChange={setRecallDialogOpen}
      />
    </div>
  )
}
