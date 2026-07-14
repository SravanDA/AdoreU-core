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
  listPackagesAction,
  bulkArchivePackagesAction,
  deactivatePackageAction,
  duplicatePackageAction,
  getPackageOwnerGlanceKPIsAction,
} from "../../actions/package.actions"
import { PackageCreateWizard } from "./package-create-wizard"
import { PackageDetailView } from "./package-detail-view"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import type { Package } from "../../types/package.types"

export function PackageListView() {
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [kpis, setKpis] = useState<any>(null)
  
  // Views
  const [isCreating, setIsCreating] = useState(false)
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  
  const fetchPackages = useCallback(async () => {
    setLoading(true)
    const [result, kpiRes] = await Promise.all([
      listPackagesAction({ search: searchQuery, isActive: undefined }),
      getPackageOwnerGlanceKPIsAction()
    ])
    if (result.success) {
      setPackages((result.data as any).packages)
    }
    if (kpiRes.success) {
      setKpis(kpiRes.data)
    }
    setLoading(false)
  }, [searchQuery])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPackages()
    }, 300)
    return () => clearTimeout(timer)
  }, [fetchPackages])

  const handleBulkArchive = async () => {
    await bulkArchivePackagesAction(Array.from(selectedIds))
    setSelectedIds(new Set())
    fetchPackages()
  }

  const handleDuplicate = async (id: string) => {
    await duplicatePackageAction(id)
    fetchPackages()
  }

  const handleDelete = async () => {
    if (!deleteId) return
    await deactivatePackageAction(deleteId)
    setDeleteId(null)
    fetchPackages()
  }

  const columns: DataTableColumn<Package>[] = useMemo(() => [
    {
      id: "name",
      header: "Package Name",
      accessorKey: "name",
      sortable: true,
      cell: (row) => (
        <div>
          <p className="font-medium text-adu-text">{row.name}</p>
          <p className="text-body2 text-adu-text-secondary">
            {row.benefits?.reduce((acc, curr) => acc + Number(curr.value), 0) || 0} total sessions
          </p>
        </div>
      )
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
              Deactivate
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ], [])

  if (viewingId) {
    return (
      <PackageDetailView 
        packageId={viewingId} 
        onBack={() => { setViewingId(null); fetchPackages() }} 
      />
    )
  }

  if (isCreating) {
    return <PackageCreateWizard onCancel={() => setIsCreating(false)} onComplete={() => { setIsCreating(false); fetchPackages() }} />
  }

  return (
    <>
      <CatalogListShell
        title="Packages"
        description="Bundle services together for upfront purchase."
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAdd={() => setIsCreating(true)}
        addLabel="New Package"
      >
        {kpis && (
          <div className="mb-8 grid grid-cols-3 gap-6">
            <div className="bg-adu-surface border border-adu-border p-6 rounded-2xl">
              <p className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-2">Total Active Packages</p>
              <p className="text-3xl font-light text-adu-text">{kpis.activeCount}</p>
            </div>
            <div className="bg-adu-surface border border-adu-border p-6 rounded-2xl">
              <p className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-2">Unredeemed Liability</p>
              <p className="text-3xl font-light text-adu-text"><CurrencyDisplay amount={kpis.unredeemedLiability} /></p>
            </div>
            <div className="bg-adu-surface border border-adu-border p-6 rounded-2xl">
              <p className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-2 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-adu-critical" /> Expiry-Risk Queue
              </p>
              <p className="text-3xl font-light text-adu-text">{kpis.expiryRiskCount}</p>
            </div>
          </div>
        )}
        <div className="bg-transparent rounded-[24px] border border-adu-border overflow-hidden">
          <DataTable
            columns={columns}
            data={packages}
            keyAccessor={(r) => r.id}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            onRowClick={(row) => setViewingId(row.id)}
            loading={loading}
            emptyMessage={searchQuery ? "No packages match your search" : "No packages created yet"}
          />
        </div>
      </CatalogListShell>

      <BulkActionBar
        selectedCount={selectedIds.size}
        onClearSelection={() => setSelectedIds(new Set())}
        onArchive={handleBulkArchive}
      />

      {isCreating && (
        <PackageCreateWizard
          onComplete={() => { setIsCreating(false); fetchPackages() }}
          onCancel={() => setIsCreating(false)}
        />
      )}

      <DestructiveActionDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Deactivate Package"
        impact="Are you sure you want to deactivate this package? Customers who already purchased it can still redeem sessions, but it won't be sold anymore."
        onConfirm={handleDelete}
        actionLabel="Deactivate"
      />
    </>
  )
}
