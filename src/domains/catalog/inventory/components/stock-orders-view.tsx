"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"
import { Search, Package, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { ConversationalEmptyState } from "@/components/ui/conversational-empty-state"
import { listPurchaseOrdersAction } from "../actions/inventory.actions"
import { CreatePurchaseOrderSheet } from "./create-purchase-order-sheet"
import { PurchaseOrderDetailSheet } from "./purchase-order-detail-sheet"
import { format } from "date-fns"

type POStatus = "all" | "draft" | "ordered" | "received" | "cancelled"

export function StockOrdersView() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<POStatus>("all")
  const [searchQuery, setSearchQuery] = useState("")
  
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [viewingId, setViewingId] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    const result = await listPurchaseOrdersAction()
    if (result.success && result.data) {
      setOrders(result.data as any[])
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const filtered = orders.filter(o => {
    if (activeTab !== "all" && activeTab !== "received") {
      if (o.status !== activeTab) return false
    } else if (activeTab === "received") {
      if (o.status !== "received" && o.status !== "partially_received") return false
    }
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (!o.supplierName.toLowerCase().includes(q) && !o.orderNumber.toLowerCase().includes(q)) return false
    }
    return true
  })

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "draft": return { status: "draft", label: "Draft" }
      case "ordered": return { status: "booked", label: "Ordered" }
      case "partially_received": return { status: "pending", label: "Partially Received" }
      case "received": return { status: "completed", label: "Received" }
      case "cancelled": return { status: "cancelled", label: "Cancelled" }
      default: return { status: "draft", label: status }
    }
  }

  const columns: DataTableColumn<any>[] = useMemo(() => [
    {
      id: "orderNumber",
      header: "Order #",
      accessorKey: "orderNumber",
      sortable: true,
      cell: (row) => <span className="font-medium text-adu-text">{row.orderNumber}</span>
    },
    {
      id: "supplierName",
      header: "Supplier",
      accessorKey: "supplierName",
      sortable: true,
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: (row) => {
        const config = getStatusConfig(row.status)
        return <StatusBadge status={config.status} label={config.label} />
      }
    },
    {
      id: "items",
      header: "Items",
      cell: (row) => <span className="text-adu-text-secondary">{row.items?.length || 0} items</span>
    },
    {
      id: "total",
      header: "Total",
      accessorKey: "totalAmount",
      sortable: true,
      cell: (row) => <CurrencyDisplay amount={Number(row.totalAmount)} className="font-medium" />
    },
    {
      id: "expectedDate",
      header: "Expected",
      accessorKey: "expectedDate",
      sortable: true,
      cell: (row) => <span className="text-adu-text-secondary">{row.expectedDate ? format(new Date(row.expectedDate), "MMM d, yyyy") : "—"}</span>
    },
    {
      id: "created",
      header: "Created",
      accessorKey: "createdAt",
      sortable: true,
      cell: (row) => <span className="text-adu-text-secondary">{format(new Date(row.createdAt), "MMM d, yyyy")}</span>
    },
  ], [])

  const TABS = [
    { id: "all" as const, label: "All orders" },
    { id: "draft" as const, label: "Drafts" },
    { id: "ordered" as const, label: "Ordered" },
    { id: "received" as const, label: "Received" },
  ]

  return (
    <div className="w-full h-full p-6 md:p-8 flex flex-col max-w-[1200px] mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-adu-text">Stock Orders</h2>
          <p className="text-sm text-adu-text-secondary mt-1">Manage purchase orders and track incoming inventory.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="bg-adu-neon text-white border-transparent text-adu-text-inverse hover:opacity-90">
          <Plus className="w-4 h-4 mr-2" />
          New Order
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex bg-adu-surface p-1 rounded-full w-fit mb-4 relative">
        {TABS.map(tab => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative px-4 py-2 text-sm font-medium rounded-full transition-colors",
                isActive
                  ? "text-adu-text-inverse"
                  : "text-adu-text-secondary hover:text-adu-text"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="stock-orders-active-tab"
                  className="absolute inset-0 bg-adu-neon text-white border-transparent  rounded-full"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search orders or suppliers..."
            className="w-full h-9 pl-9 pr-3 rounded-[20px] bg-adu-surface border border-adu-border text-sm text-adu-text placeholder:text-adu-text-muted outline-none focus:border-adu-border transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 bg-adu-surface rounded-[16px] border border-adu-border overflow-hidden min-h-0 flex flex-col">
        <DataTable
          columns={columns}
          data={filtered}
          keyAccessor={(row) => row.id}
          onRowClick={(row) => setViewingId(row.id)}
          loading={loading}
          emptyState={
            <ConversationalEmptyState
              title="No stock orders found"
              description="Create a purchase order to track inventory requested from your suppliers."
              actionLabel="Create Order"
              onAction={() => setIsCreateOpen(true)}
              icon={<Package className="w-5 h-5" />}
            />
          }
        />
      </div>

      <CreatePurchaseOrderSheet
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={loadData}
      />

      <PurchaseOrderDetailSheet
        orderId={viewingId}
        onOpenChange={(open) => !open && setViewingId(null)}
        onSuccess={loadData}
      />
    </div>
  )
}
