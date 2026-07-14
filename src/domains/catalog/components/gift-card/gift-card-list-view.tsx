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
import { format } from "date-fns"
import {
  listGiftCardsAction,
  bulkArchiveGiftCardsAction,
  deactivateGiftCardAction,
  duplicateGiftCardAction,
} from "../../actions/gift-card.actions"
import { GiftCardCreateWizard } from "./gift-card-create-wizard"
import { GiftCardDetailView } from "./gift-card-detail-view"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import type { GiftCard } from "../../types/gift-card.types"

export function GiftCardListView() {
  const [giftCards, setGiftCards] = useState<GiftCard[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  
  // Views
  const [isCreating, setIsCreating] = useState(false)
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  
  const fetchGiftCards = useCallback(async () => {
    setLoading(true)
    const result = await listGiftCardsAction({ search: searchQuery })
    if (result.success) {
      setGiftCards((result.data as any).giftCards)
    }
    setLoading(false)
  }, [searchQuery])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchGiftCards()
    }, 300)
    return () => clearTimeout(timer)
  }, [fetchGiftCards])

  const handleBulkArchive = async () => {
    await bulkArchiveGiftCardsAction(Array.from(selectedIds))
    setSelectedIds(new Set())
    fetchGiftCards()
  }

  const handleDuplicate = async (id: string) => {
    await duplicateGiftCardAction(id)
    fetchGiftCards()
  }

  const handleDelete = async () => {
    if (!deleteId) return
    await deactivateGiftCardAction(deleteId)
    setDeleteId(null)
    fetchGiftCards()
  }

  const columns: DataTableColumn<GiftCard>[] = useMemo(() => [
    {
      id: "code",
      header: "Code",
      accessorKey: "code",
      sortable: true,
      cell: (row) => (
        <div>
          <p className="font-medium text-adu-text font-mono">{row.code}</p>
          {row.purchaserId && <p className="text-body2 text-adu-text-secondary">Purchaser: {row.purchaserId}</p>}
        </div>
      )
    },
    {
      id: "initialValue",
      header: "Value",
      accessorKey: "initialValue",
      sortable: true,
      cell: (row) => <span className="font-medium text-adu-text">${Number(row.initialValue).toFixed(2)}</span>
    },
    {
      id: "issued",
      header: "Issued",
      accessorKey: "createdAt",
      sortable: true,
      cell: (row) => <span className="text-adu-text">{format(new Date(row.createdAt), "MMM d, yyyy")}</span>
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: (row) => {
        let variant: "success" | "warning" | "error" | "default" = "default"
        if (row.status === "purchased" || row.status === "partially_redeemed") variant = "success"
        if (row.status === "exhausted") variant = "default"
        if (row.status === "expired") variant = "error"
        
        return (
          <StatusBadge 
            status={row.status} 
             
          />
        )
      }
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
              Cancel Card
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ], [])

  if (viewingId) {
    return (
      <GiftCardDetailView 
        giftCardId={viewingId} 
        onBack={() => { setViewingId(null); fetchGiftCards() }} 
      />
    )
  }

  return (
    <>
      <CatalogListShell
        title="Gift Cards"
        impact="Issue and manage gift cards and store credit."
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAdd={() => setIsCreating(true)}
        addLabel="Issue Gift Card"
      >
        <div className="bg-transparent rounded-[24px] border border-adu-border overflow-hidden">
          <DataTable
            columns={columns}
            data={giftCards}
            keyAccessor={(r) => r.id}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            onRowClick={(row) => setViewingId(row.id)}
            loading={loading}
            emptyMessage={searchQuery ? "No gift cards match your search" : "No gift cards issued yet"}
          />
        </div>
      </CatalogListShell>

      <BulkActionBar
        selectedCount={selectedIds.size}
        onClearSelection={() => setSelectedIds(new Set())}
        onArchive={handleBulkArchive}
      />

      {isCreating && (
        <GiftCardCreateWizard
          onComplete={() => { setIsCreating(false); fetchGiftCards() }}
          onCancel={() => setIsCreating(false)}
        />
      )}

      <DestructiveActionDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Cancel Gift Card"
        impact="Are you sure you want to cancel this gift card? Its remaining balance will be voided."
        onConfirm={handleDelete}
        actionLabel="Cancel Card"
      />
    </>
  )
}
