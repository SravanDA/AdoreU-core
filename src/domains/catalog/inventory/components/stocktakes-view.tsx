"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Search, ClipboardList, Plus, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { ConversationalEmptyState } from "@/components/ui/conversational-empty-state"
import { listAuditsAction, startAuditAction } from "../actions/inventory.actions"
import { StocktakeDetailSheet } from "./stocktake-detail-sheet"
import { format } from "date-fns"
import { toast } from "sonner"

export function StocktakesView() {
  const [audits, setAudits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [isStarting, setIsStarting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    const result = await listAuditsAction()
    if (result.success && result.data) {
      setAudits(result.data as any[])
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const filtered = audits.filter(a => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (!a.notes?.toLowerCase().includes(q)) return false
    }
    return true
  })

  const inProgressAudit = audits.find(a => a.status === "in_progress")

  const handleStartStocktake = async () => {
    if (inProgressAudit) {
      setViewingId(inProgressAudit.id)
      return
    }
    
    setIsStarting(true)
    const res = await startAuditAction({ notes: "Routine stocktake" })
    setIsStarting(false)
    
    if (!res.success) {
      toast.error(res.error || "Failed to start stocktake")
      return
    }
    
    toast.success("Stocktake started")
    loadData()
    setViewingId((res.data as any).id)
  }

  const columns: DataTableColumn<any>[] = useMemo(() => [
    {
      id: "date",
      header: "Started",
      accessorKey: "startedAt",
      sortable: true,
      cell: (row) => <span className="font-medium text-adu-text">{format(new Date(row.startedAt), "MMM d, yyyy")}</span>
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: (row) => {
        if (row.status === "in_progress") return <StatusBadge status="booked" label="In Progress" />
        if (row.status === "completed") return <StatusBadge status="completed" label="Completed" />
        return <StatusBadge status="cancelled" label="Cancelled" />
      }
    },
    {
      id: "items",
      header: "Items Counted",
      cell: (row) => {
        if (row.status === "in_progress") {
          const counted = row.items?.filter((i: any) => i.actualStock !== null).length || 0
          const total = row.items?.length || 0
          return <span className="text-adu-text-secondary">{counted} of {total} items</span>
        }
        return <span className="text-adu-text-secondary">{row.items?.length || 0} items</span>
      }
    },
    {
      id: "discrepancies",
      header: "Discrepancies",
      cell: (row) => {
        if (row.status === "in_progress") return <span className="text-adu-text-muted">—</span>
        const discrepancies = row.items?.filter((i: any) => i.discrepancy !== 0).length || 0
        return (
          <span className={cn(
            "font-medium", 
            discrepancies > 0 ? "text-amber-500" : "text-green-500"
          )}>
            {discrepancies}
          </span>
        )
      }
    },
    {
      id: "completed",
      header: "Completed",
      accessorKey: "completedAt",
      sortable: true,
      cell: (row) => <span className="text-adu-text-secondary">{row.completedAt ? format(new Date(row.completedAt), "MMM d, yyyy") : "—"}</span>
    },
  ], [])

  return (
    <div className="w-full h-full p-6 md:p-8 flex flex-col max-w-[1200px] mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-adu-text">Stocktakes</h2>
          <p className="text-sm text-adu-text-secondary mt-1">Audit your inventory counts to maintain accurate stock levels.</p>
        </div>
        <Button onClick={handleStartStocktake} disabled={isStarting} className="bg-adu-neon text-white border-transparent text-adu-text-inverse hover:opacity-90">
          <Plus className="w-4 h-4 mr-2" />
          {inProgressAudit ? "Continue Stocktake" : "Start Stocktake"}
        </Button>
      </div>

      {inProgressAudit && (
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-[16px] p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="text-sm font-semibold text-blue-400">Stocktake in progress</h3>
              <p className="text-sm text-adu-text-secondary">You have an active stocktake started on {format(new Date(inProgressAudit.startedAt), "MMM d, yyyy")}.</p>
            </div>
          </div>
          <Button size="sm" onClick={() => setViewingId(inProgressAudit.id)} className="bg-blue-500 text-foreground hover:bg-blue-600">
            Continue Counting
          </Button>
        </div>
      )}

      {/* Search */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stocktakes..."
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
              title="No stocktakes found"
              description="Regular stocktakes help ensure your inventory records match what's actually on your shelves."
              actionLabel="Start Stocktake"
              onAction={handleStartStocktake}
              icon={<ClipboardList className="w-5 h-5" />}
            />
          }
        />
      </div>

      <StocktakeDetailSheet
        auditId={viewingId}
        onOpenChange={(open) => !open && setViewingId(null)}
        onSuccess={loadData}
      />
    </div>
  )
}
