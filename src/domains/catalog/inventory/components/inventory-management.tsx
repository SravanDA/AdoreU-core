"use client"

// AdoreU — Inventory Management (Fresha 2.0 Redesign)
// Design: Fresha-style product list with DataTable, stock alerts banner,
// tab filters (All, Consumables, Retail), search and category filter.

import { useEffect, useState, useCallback } from "react"
import { listProductsAction, getLowStockAlertsAction } from "../actions/inventory.actions"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Search, AlertTriangle, Package, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { CreateProductSheet } from "./create-product-sheet"
import { AdjustStockSheet } from "./adjust-stock-sheet"
import { ConversationalEmptyState } from "@/components/ui/conversational-empty-state"
import { PurchaseOrdersView } from "./purchase-orders-view"
import { StockMovementsView } from "./stock-movements-view"

type ProductTab = "all" | "consumable" | "retail" | "purchase_orders" | "movements"

interface ProductItem {
  id: string
  name: string
  type: string
  price: unknown
  category: { id: string; name: string } | null
  inventoryItem: { currentStock: number; unit: string; lowStockThreshold: number } | null
}

export function InventoryManagement() {
  const [products, setProducts] = useState<ProductItem[]>([])
  const [alerts, setAlerts] = useState<ProductItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<ProductTab>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [adjustProduct, setAdjustProduct] = useState<any>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    const [prodRes, alertRes] = await Promise.all([
      listProductsAction(),
      getLowStockAlertsAction(),
    ])
    if (prodRes.success && prodRes.data) setProducts(prodRes.data as ProductItem[])
    if (alertRes.success && alertRes.data) setAlerts(alertRes.data as unknown as ProductItem[])
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  // Filter
  const filtered = products.filter(p => {
    if (activeTab !== "all" && p.type !== activeTab) return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (!p.name.toLowerCase().includes(q) && !p.category?.name?.toLowerCase().includes(q)) return false
    }
    return true
  })

  const columns: DataTableColumn<ProductItem>[] = [
    {
      id: "name",
      header: "Product",
      sortable: true,
      accessorKey: "name",
      cell: (row) => (
        <div>
          <p className="text-sm font-medium text-adu-text">{row.name}</p>
          {row.category && <p className="text-xs text-adu-text-muted">{row.category.name}</p>}
        </div>
      ),
    },
    {
      id: "type",
      header: "Type",
      sortable: true,
      accessorKey: "type",
      cell: (row) => (
        <span className={cn(
          "text-micro font-medium px-2 py-0.5 rounded border",
          row.type === "retail"
            ? "text-adu-accent/70 bg-adu-accent/10/10 border-adu-accent/20"
            : "text-adu-accent/70 bg-adu-accent/10/10 border-adu-accent/20"
        )}>
          {row.type === "retail" ? "Retail" : "Consumable"}
        </span>
      ),
    },
    {
      id: "price",
      header: "Price",
      sortable: true,
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => (
        row.type === "retail"
          ? <CurrencyDisplay amount={Number(row.price)} className="text-sm font-medium text-adu-text" />
          : <span className="text-sm text-adu-text-muted">—</span>
      ),
    },
    {
      id: "stock",
      header: "In stock",
      sortable: true,
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => {
        const stock = Number(row.inventoryItem?.currentStock || 0)
        const threshold = Number(row.inventoryItem?.lowStockThreshold || 5)
        const isLow = stock <= threshold
        const isZero = stock <= 0
        return (
          <div className="flex items-center justify-end gap-2">
            {isLow && (
              <AlertTriangle className={cn("w-3.5 h-3.5", isZero ? "text-adu-critical/70" : "text-adu-warning/70")} />
            )}
            <span className={cn(
              "text-sm font-medium",
              isZero ? "text-adu-critical/70" : isLow ? "text-adu-warning/70" : "text-adu-text"
            )}>
              {stock}
            </span>
            <span className="text-xs text-adu-text-muted">
              {row.inventoryItem?.unit || "units"}
            </span>
          </div>
        )
      },
    },
    {
      id: "actions",
      header: "",
      sortable: false,
      className: "text-right",
      cell: (row) => (
        <button
          onClick={(e) => {
            e.stopPropagation()
            setAdjustProduct(row)
          }}
          className="text-xs font-medium text-adu-neon hover:underline"
        >
          Adjust
        </button>
      ),
    },
  ]

  const TABS = [
    { id: "all" as const, label: "All products" },
    { id: "consumable" as const, label: "Consumables" },
    { id: "retail" as const, label: "Retail" },
    { id: "purchase_orders" as const, label: "Purchase Orders" },
    { id: "movements" as const, label: "Movements" },
  ]

  return (
    <div className="w-full min-h-full relative">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-base font-medium text-adu-text">Inventory</h1>
            <p className="text-sm text-adu-text-muted mt-1">
              {products.length} product{products.length !== 1 ? "s" : ""}
              {alerts.length > 0 && (
                <span className="text-adu-warning/70 ml-2">· {alerts.length} low stock</span>
              )}
            </p>
          </div>
          <Button onClick={() => setIsCreateOpen(true)} className="bg-adu-surface text-adu-text-inverse hover:bg-adu-surface">
            <Plus className="w-4 h-4 mr-2" />
            New Product
          </Button>
        </div>

        {/* Low Stock Alerts Banner */}
        {alerts.length > 0 && (
          <div className="border border-adu-warning/20 bg-adu-warning/10/5 rounded-[16px] p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-adu-warning/70" />
              <h3 className="text-sm font-medium text-adu-warning/70">Low stock alerts</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {alerts.slice(0, 6).map(a => {
                const stock = Number(a.inventoryItem?.currentStock || 0)
                return (
                  <span key={a.id} className={cn(
                    "text-xs px-2 py-1 rounded border",
                    stock <= 0
                      ? "text-adu-critical/70 bg-adu-critical/10/10 border-adu-critical/20"
                      : "text-adu-warning/70 bg-adu-warning/10/10 border-adu-warning/20"
                  )}>
                    {a.name}: {stock} {a.inventoryItem?.unit || "units"}
                  </span>
                )
              })}
              {alerts.length > 6 && (
                <span className="text-xs text-adu-text-muted px-2 py-1">
                  +{alerts.length - 6} more
                </span>
              )}
            </div>
          </div>
        )}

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
                    layoutId="inventory-active-tab"
                    className="absolute inset-0 bg-adu-surface shadow-subtle rounded-full"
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
              placeholder="Search products..."
              className="w-full h-10 pl-9 pr-3 rounded-[12px] bg-adu-surface border border-adu-border text-sm text-adu-text placeholder:text-adu-text-muted outline-none focus:border-adu-border transition-colors"
            />
          </div>
        </div>

        {/* Content */}
        {activeTab === "purchase_orders" ? (
          <PurchaseOrdersView />
        ) : activeTab === "movements" ? (
          <StockMovementsView />
        ) : (
          <div >
          <DataTable
            columns={columns}
            data={filtered}
            keyAccessor={(row) => row.id}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            loading={loading}
            emptyMessage="No products found"
            emptyState={
              <ConversationalEmptyState
                title="Your inventory is empty"
                description="Start tracking retail and consumable products here to manage stock levels automatically."
                actionLabel="New Product"
                onAction={() => setIsCreateOpen(true)}
                icon={<Package className="w-5 h-5" />}
              />
            }
            pageSize={25}
          />
        </div>
        )}
      </div>
      <CreateProductSheet
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={loadData}
      />
      <AdjustStockSheet
        open={!!adjustProduct}
        onOpenChange={(open) => {
          if (!open) setAdjustProduct(null)
        }}
        product={adjustProduct}
        onSuccess={loadData}
      />
    </div>
  )
}
