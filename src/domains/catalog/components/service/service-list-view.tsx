"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { CatalogListShell } from "../shared/catalog-list-shell"
import { BulkActionBar } from "../shared/bulk-action-bar"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import {
  listServicesAction,
  bulkArchiveServicesAction,
  bulkDeleteServicesAction,
  bulkRestoreServicesAction,
  deleteServiceAction,
  duplicateServiceAction,
} from "../../actions/service.actions"
import { ServiceCreateWizard } from "./service-create-wizard"
import { ServiceDetailView } from "./service-detail-view"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"

interface ServiceItem {
  id: string
  name: string
  description: string | null
  durationMinutes: number
  price: number
  isActive: boolean
  deletedAt: Date | null
  category: { id: string; name: string } | null
}

export function ServiceListView() {
  const router = useRouter()
  const [services, setServices] = useState<ServiceItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  
  // Views
  const [isCreating, setIsCreating] = useState(false)
  const [viewingServiceId, setViewingServiceId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  
  const fetchServices = useCallback(async () => {
    setLoading(true)
    const result = await listServicesAction({ search: searchQuery, isActive: undefined }) // Get all, even inactive/archived for this view if needed, but let's stick to default list for now
    if (result.success) {
      setServices((result.data as any).services)
    }
    setLoading(false)
  }, [searchQuery])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchServices()
    }, 300)
    return () => clearTimeout(timer)
  }, [fetchServices])

  const handleBulkArchive = async () => {
    await bulkArchiveServicesAction(Array.from(selectedIds))
    setSelectedIds(new Set())
    fetchServices()
  }

  const handleBulkDelete = async () => {
    await bulkDeleteServicesAction(Array.from(selectedIds))
    setSelectedIds(new Set())
    fetchServices()
  }

  const handleDuplicate = async (id: string) => {
    await duplicateServiceAction(id)
    fetchServices()
  }

  const handleDelete = async () => {
    if (!deleteId) return
    await deleteServiceAction(deleteId)
    setDeleteId(null)
    fetchServices()
  }

  const columns: DataTableColumn<ServiceItem>[] = useMemo(() => [
    {
      id: "name",
      header: "Service Name",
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
      id: "duration",
      header: "Duration",
      accessorKey: "durationMinutes",
      sortable: true,
      cell: (row) => <span className="text-adu-text">{row.durationMinutes} min</span>
    },
    {
      id: "price",
      header: "Price",
      accessorKey: "price",
      sortable: true,
      cell: (row) => <CurrencyDisplay amount={row.price} className="text-adu-text font-medium" />
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "isActive",
      sortable: true,
      cell: (row) => (
        <StatusBadge 
          status={row.deletedAt ? "deleted" : row.isActive ? "active" : "inactive"} 
           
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
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setViewingServiceId(row.id) }} className="text-adu-text hover:bg-adu-surface-hover">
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

  if (viewingServiceId) {
    return (
      <ServiceDetailView 
        serviceId={viewingServiceId} 
        onBack={() => { setViewingServiceId(null); fetchServices() }} 
      />
    )
  }

  return (
    <>
      <CatalogListShell
        title="Services"
        impact="Manage your service menu, pricing, and durations."
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAdd={() => setIsCreating(true)}
        addLabel="New Service"
      >
        <div className="bg-transparent rounded-[24px] border border-adu-border overflow-hidden">
          <DataTable
            columns={columns}
            data={services}
            keyAccessor={(r) => r.id}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            onRowClick={(row) => setViewingServiceId(row.id)}
            loading={loading}
            emptyMessage={searchQuery ? "No services match your search" : "No services created yet"}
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
        <ServiceCreateWizard
          onComplete={() => { setIsCreating(false); fetchServices() }}
          onCancel={() => setIsCreating(false)}
        />
      )}

      <DestructiveActionDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Service"
        impact="Are you sure you want to delete this service? This action cannot be undone."
        onConfirm={handleDelete}
        actionLabel="Delete Service"
      />
    </>
  )
}
