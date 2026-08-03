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
  listMembershipsAction,
  bulkArchiveMembershipsAction,
  deactivateMembershipAction,
  duplicateMembershipAction,
  getMembershipOwnerGlanceKPIsAction
} from "../../actions/membership.actions"
import { MembershipCreateWizard } from "./membership-create-wizard"
import { MembershipDetailView } from "./membership-detail-view"
import { MembershipAnalytics } from "@/domains/loyalty/components/membership-analytics"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import type { Membership } from "../../types/membership.types"

export function MembershipListView() {
  const [memberships, setMemberships] = useState<Membership[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [kpis, setKpis] = useState<any>(null)
  
  // Views
  const [isCreating, setIsCreating] = useState(false)
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  
  const fetchMemberships = useCallback(async () => {
    setLoading(true)
    const [result, kpiRes] = await Promise.all([
      listMembershipsAction({ search: searchQuery, isActive: undefined }),
      getMembershipOwnerGlanceKPIsAction()
    ])
    if (result.success) {
      setMemberships((result.data as any).memberships)
    }
    if (kpiRes.success) {
      setKpis(kpiRes.data)
    }
    setLoading(false)
  }, [searchQuery])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMemberships()
    }, 300)
    return () => clearTimeout(timer)
  }, [fetchMemberships])

  const handleBulkArchive = async () => {
    await bulkArchiveMembershipsAction(Array.from(selectedIds))
    setSelectedIds(new Set())
    fetchMemberships()
  }

  const handleDuplicate = async (id: string) => {
    await duplicateMembershipAction(id)
    fetchMemberships()
  }

  const handleDelete = async () => {
    if (!deleteId) return
    await deactivateMembershipAction(deleteId)
    setDeleteId(null)
    fetchMemberships()
  }

  const columns: DataTableColumn<Membership>[] = useMemo(() => [
    {
      id: "name",
      header: "Membership Name",
      accessorKey: "name",
      sortable: true,
      cell: (row) => (
        <div>
          <p className="font-medium text-adu-text">{row.name}</p>
          <p className="text-body2 text-adu-text-secondary">{row.benefits?.length || 0} benefits</p>
        </div>
      )
    },
    {
      id: "billing",
      header: "Billing Cycle",
      accessorKey: "billingCycle",
      sortable: true,
      cell: (row) => <span className="text-adu-text capitalize">{row.billingCycle}</span>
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
      <MembershipDetailView 
        membershipId={viewingId} 
        onBack={() => { setViewingId(null); fetchMemberships() }} 
      />
    )
  }

  return (
    <>
      <CatalogListShell
        title="Memberships"
        description="Manage recurring subscription programs and their benefits."
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAdd={() => setIsCreating(true)}
        addLabel="New Membership"
      >
        {kpis && (
          <div className="mb-8 grid grid-cols-4 gap-6">
            <div className="bg-adu-surface border border-adu-border p-6 rounded-2xl">
              <p className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-2">Active Members</p>
              <p className="text-3xl font-light text-adu-text">{kpis.activeCount}</p>
            </div>
            <div className="bg-adu-surface border border-adu-border p-6 rounded-2xl">
              <p className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-2">MRR</p>
              <p className="text-3xl font-light text-adu-text"><CurrencyDisplay amount={kpis.mrr} /></p>
            </div>
            <div className="bg-adu-surface border border-adu-border p-6 rounded-2xl">
              <p className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-2">At-Risk Renewals</p>
              <p className="text-3xl font-light text-adu-text">{kpis.atRiskRenewals}</p>
            </div>
            <div className="bg-adu-surface border border-adu-border p-6 rounded-2xl">
              <p className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest mb-2">Utilization Rate</p>
              <p className="text-3xl font-light text-adu-text">{kpis.utilizationRate}%</p>
            </div>
          </div>
        )}
        <div className="bg-transparent rounded-[24px] border border-adu-border overflow-hidden">
          <DataTable
            columns={columns}
            data={memberships}
            keyAccessor={(r) => r.id}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            onRowClick={(row) => setViewingId(row.id)}
            loading={loading}
            emptyMessage={searchQuery ? "No memberships match your search" : "No memberships created yet"}
          />
        </div>
      </CatalogListShell>

      <BulkActionBar
        selectedCount={selectedIds.size}
        onClearSelection={() => setSelectedIds(new Set())}
        onArchive={handleBulkArchive}
      />

      {isCreating && (
        <MembershipCreateWizard
          onComplete={() => { setIsCreating(false); fetchMemberships() }}
          onCancel={() => setIsCreating(false)}
        />
      )}

      <DestructiveActionDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Deactivate Membership"
        impact="Are you sure you want to deactivate this membership? Active members will not be affected, but no new members can join."
        onConfirm={handleDelete}
        actionLabel="Deactivate"
      />
    </>
  )
}
