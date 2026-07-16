"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { Search, Truck } from "lucide-react"
import { ConversationalEmptyState } from "@/components/ui/conversational-empty-state"
import { listSuppliersAction } from "../actions/inventory.actions"
import { format } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { useRouter } from "next/navigation"

export function SuppliersView() {
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()

  const loadData = useCallback(async () => {
    setLoading(true)
    const result = await listSuppliersAction()
    if (result.success && result.data) {
      setSuppliers(result.data as any[])
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const filtered = suppliers.filter(s => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (!s.name.toLowerCase().includes(q)) return false
    }
    return true
  })

  const columns: DataTableColumn<any>[] = useMemo(() => [
    {
      id: "name",
      header: "Supplier Name",
      accessorKey: "name",
      sortable: true,
      cell: (row) => <span className="font-medium text-adu-text">{row.name}</span>
    },
    {
      id: "products",
      header: "Products",
      accessorKey: "productCount",
      sortable: true,
      cell: (row) => <span className="text-adu-text-secondary">{row.productCount}</span>
    },
    {
      id: "orders",
      header: "Orders",
      accessorKey: "orderCount",
      sortable: true,
      cell: (row) => <span className="text-adu-text-secondary">{row.orderCount}</span>
    },
    {
      id: "lastOrder",
      header: "Last Order",
      accessorKey: "lastOrderDate",
      sortable: true,
      cell: (row) => <span className="text-adu-text-secondary">{row.lastOrderDate ? format(new Date(row.lastOrderDate), "MMM d, yyyy") : "—"}</span>
    },
    {
      id: "total",
      header: "Total Ordered",
      accessorKey: "totalOrdered",
      sortable: true,
      cell: (row) => <CurrencyDisplay amount={row.totalOrdered} className="font-medium" />
    }
  ], [])

  return (
    <div className="w-full h-full p-6 md:p-8 flex flex-col max-w-[1200px] mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-adu-text">Suppliers</h2>
          <p className="text-sm text-adu-text-secondary mt-1">Directory of product and equipment suppliers.</p>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search suppliers..."
            className="w-full h-9 pl-9 pr-3 rounded-[20px] bg-adu-surface border border-adu-border text-sm text-adu-text placeholder:text-adu-text-muted outline-none focus:border-adu-border transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 bg-adu-surface rounded-[16px] border border-adu-border overflow-hidden min-h-0 flex flex-col">
        <DataTable
          columns={columns}
          data={filtered}
          keyAccessor={(row) => row.name}
          onRowClick={(row) => router.push(`/operations/team?tab=orders&search=${encodeURIComponent(row.name)}`)}
          loading={loading}
          emptyState={
            <ConversationalEmptyState
              title="No suppliers found"
              description="Suppliers are automatically added when you create products or purchase orders with a supplier name."
              icon={<Truck className="w-5 h-5" />}
            />
          }
        />
      </div>
    </div>
  )
}
