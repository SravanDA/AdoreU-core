"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { Search, Activity } from "lucide-react"
import { ConversationalEmptyState } from "@/components/ui/conversational-empty-state"
import { listStockMovementsAction } from "../actions/inventory.actions"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

export function StockMovementsView() {
  const [movements, setMovements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  const loadData = useCallback(async () => {
    setLoading(true)
    const result = await listStockMovementsAction()
    if (result.success && result.data) {
      setMovements(result.data as any[])
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const filtered = movements.filter(m => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (!m.product?.name?.toLowerCase().includes(q) && !m.note?.toLowerCase().includes(q)) return false
    }
    return true
  })

  const columns: DataTableColumn<any>[] = useMemo(() => [
    {
      id: "date",
      header: "Date",
      accessorKey: "createdAt",
      sortable: true,
      cell: (row) => <span className="text-sm font-medium text-adu-text">{format(new Date(row.createdAt), "MMM d, yyyy HH:mm")}</span>
    },
    {
      id: "product",
      header: "Product",
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-adu-text">{row.product?.name || "Unknown Product"}</p>
          <p className="text-xs text-adu-text-muted capitalize">{row.product?.type || "Unknown Type"}</p>
        </div>
      )
    },
    {
      id: "type",
      header: "Type",
      accessorKey: "type",
      sortable: true,
      cell: (row) => (
        <span className="text-xs font-medium uppercase tracking-widest text-adu-text-secondary">
          {row.type.replace(/_/g, " ")}
        </span>
      )
    },
    {
      id: "quantity",
      header: "Quantity",
      accessorKey: "quantity",
      sortable: true,
      cell: (row) => {
        const qty = Number(row.quantity)
        const isPositive = qty > 0
        return (
          <span className={cn("font-medium", isPositive ? "text-green-500" : "text-amber-500")}>
            {isPositive ? "+" : ""}{qty}
          </span>
        )
      }
    },
    {
      id: "note",
      header: "Note",
      accessorKey: "note",
      cell: (row) => <span className="text-sm text-adu-text-secondary">{row.note || "—"}</span>
    },
  ], [])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-adu-text">Stock Movements</h2>
          <p className="text-sm text-adu-text-secondary mt-1">Audit log of all inventory adjustments, purchases, and consumption.</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search movements..."
            className="w-full h-9 pl-9 pr-3 rounded-[20px] bg-adu-surface border border-adu-border text-sm text-adu-text placeholder:text-adu-text-muted outline-none focus:border-adu-border transition-colors"
          />
        </div>
      </div>

      <div className="border border-adu-border bg-adu-surface rounded-[16px] overflow-hidden">
        <DataTable
          columns={columns}
          data={filtered}
          keyAccessor={(row) => row.id}
          loading={loading}
          emptyState={
            <ConversationalEmptyState
              title="No movements yet"
              description="When stock is purchased, consumed, or adjusted, it will appear here."
              icon={<Activity className="w-5 h-5" />}
            />
          }
        />
      </div>
    </div>
  )
}
