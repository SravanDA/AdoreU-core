"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { CatalogListShell } from "../shared/catalog-list-shell"
import { BulkActionBar } from "../shared/bulk-action-bar"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import {
  listProductsAction,
  bulkArchiveProductsAction,
  bulkDeleteProductsAction,
  deleteProductAction,
  duplicateProductAction,
} from "../../actions/product.actions"
import { ProductCreateWizard } from "./product-create-wizard"
import { ProductDetailView } from "./product-detail-view"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import type { ProductWithCategory } from "../../types/product.types"

export function ProductListView() {
  const [products, setProducts] = useState<ProductWithCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  
  // Views
  const [isCreating, setIsCreating] = useState(false)
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  
  const fetchProducts = useCallback(async () => {
    setLoading(true)
    const result = await listProductsAction({ search: searchQuery, isActive: undefined })
    if (result.success) {
      setProducts((result.data as any).products)
    }
    setLoading(false)
  }, [searchQuery])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts()
    }, 300)
    return () => clearTimeout(timer)
  }, [fetchProducts])

  const handleBulkArchive = async () => {
    await bulkArchiveProductsAction(Array.from(selectedIds))
    setSelectedIds(new Set())
    fetchProducts()
  }

  const handleBulkDelete = async () => {
    await bulkDeleteProductsAction(Array.from(selectedIds))
    setSelectedIds(new Set())
    fetchProducts()
  }

  const handleDuplicate = async (id: string) => {
    await duplicateProductAction(id)
    fetchProducts()
  }

  const handleDelete = async () => {
    if (!deleteId) return
    await deleteProductAction(deleteId)
    setDeleteId(null)
    fetchProducts()
  }

  const columns: DataTableColumn<ProductWithCategory>[] = useMemo(() => [
    {
      id: "name",
      header: "Product Name",
      accessorKey: "name",
      sortable: true,
      cell: (row) => (
        <div>
          <p className="font-medium text-adu-text">{row.name}</p>
          {row.category && <p className="text-body2 text-adu-text-secondary">{row.category.name}</p>}
        </div>
      )
    },
    {
      id: "sku",
      header: "SKU",
      accessorKey: "sku",
      sortable: true,
      cell: (row) => <span className="text-adu-text">{row.sku || "—"}</span>
    },
    {
      id: "price",
      header: "Price",
      accessorKey: "price",
      sortable: true,
      cell: (row) => <CurrencyDisplay amount={Number(row.price)} className="text-adu-text font-medium" />
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "isActive",
      sortable: true,
      cell: (row) => (
        <StatusBadge 
          status={row.isActive ? "active" : "inactive"} 
           
        />
      )
    },
    {
      id: "actions",
      header: "",
      className: "w-12 text-right",
      cell: (row) => (
        <DropdownMenu>
          <DropdownMenuTrigger 
            onClick={(e) => e.stopPropagation()}
            className="inline-flex shrink-0 items-center justify-center rounded-md w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-adu-surface-hover"
          >
            <MoreHorizontal className="w-4 h-4 text-adu-text-secondary" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 bg-adu-surface border-adu-border">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setViewingId(row.id) }} className="text-adu-text hover:bg-adu-surface-hover">
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleDuplicate(row.id) }} className="text-adu-text hover:bg-adu-surface-hover">
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setDeleteId(row.id) }} className="text-red-400 hover:bg-red-400/10 hover:text-red-300">
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ], [])

  if (viewingId) {
    return (
      <ProductDetailView 
        productId={viewingId} 
        onBack={() => { setViewingId(null); fetchProducts() }} 
      />
    )
  }

  return (
    <>
      <CatalogListShell
        title="Retail Products"
        impact="Manage your physical inventory and retail offerings."
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAdd={() => setIsCreating(true)}
        addLabel="New Product"
      >
        <div className="bg-transparent rounded-[24px] border border-adu-border overflow-hidden">
          <DataTable
            columns={columns}
            data={products}
            keyAccessor={(r) => r.id}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            onRowClick={(row) => setViewingId(row.id)}
            loading={loading}
            emptyMessage={searchQuery ? "No products match your search" : "No products created yet"}
          />
        </div>
      </CatalogListShell>

      <BulkActionBar
        selectedCount={selectedIds.size}
        onClearSelection={() => setSelectedIds(new Set())}
        onArchive={handleBulkArchive}
        onDelete={handleBulkDelete}
      />

      {isCreating && (
        <ProductCreateWizard
          onComplete={() => { setIsCreating(false); fetchProducts() }}
          onCancel={() => setIsCreating(false)}
        />
      )}

      <DestructiveActionDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Product"
        impact="Are you sure you want to delete this product? This action cannot be undone."
        onConfirm={handleDelete}
        actionLabel="Delete"
      />
    </>
  )
}
