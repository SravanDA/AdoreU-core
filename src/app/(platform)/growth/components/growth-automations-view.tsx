"use client"

import { useState, useEffect } from "react"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { Zap, Play, Pause, MoreHorizontal, Settings, ArrowUpRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { AutomationCanvas } from "@/domains/automation/components/flow-builder/automation-canvas"

import { getAutomations, toggleAutomationStatus, type AutomationViewModel } from "@/domains/growth/actions/automations.actions"

export function GrowthAutomationsView() {
  const [data, setData] = useState<AutomationViewModel[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    getAutomations().then(fetchedData => {
      setData(fetchedData)
      setLoading(false)
    }).catch(err => {
      console.error("Failed to fetch automations", err)
      setLoading(false)
    })
  }, [])

  const toggleStatus = async (id: string) => {
    const item = data.find(d => d.id === id)
    if (!item) return

    const newStatus = item.status === "active" ? "paused" : "active"
    
    // Optimistic UI update
    setData(data.map(d => d.id === id ? { ...d, status: newStatus } : d))
    
    try {
      await toggleAutomationStatus(id, newStatus)
    } catch (err) {
      console.error("Failed to toggle automation status", err)
      // Revert on failure
      setData(data.map(d => d.id === id ? { ...d, status: item.status } : d))
    }
  }

  const columns: DataTableColumn<AutomationViewModel>[] = [
    {
      id: "name",
      header: "Automation Name",
      accessorKey: "name",
      cell: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-adu-text font-medium text-[15px]">{row.name}</span>
          <span className="text-adu-text-secondary text-sm">Trigger: {row.trigger}</span>
        </div>
      )
    },
    {
      id: "status",
      header: "Status",
      accessorKey: "status",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Switch 
            checked={row.status === "active"}
            onCheckedChange={() => toggleStatus(row.id)}
          />
          <StatusBadge 
            status={row.status === "active" ? "active" : "inactive"} 
            label={row.status === "active" ? "Active" : "Paused"} 
          />
        </div>
      )
    },
    {
      id: "sent",
      header: "Sent (30d)",
      accessorKey: "sent",
      cell: (row) => <span className="text-adu-text font-medium tabular-nums">{row.sent.toLocaleString()}</span>
    },
    {
      id: "conversion",
      header: "Conversion",
      accessorKey: "conversionRate",
      cell: (row) => (
        <span className="text-adu-text font-medium tabular-nums">{row.conversionRate.toFixed(1)}%</span>
      )
    },
    {
      id: "revenue",
      header: "Revenue Generated",
      accessorKey: "revenue",
      cell: (row) => (
        <span className="text-adu-text font-medium tabular-nums">
          <CurrencyDisplay amount={row.revenue} />
        </span>
      )
    },
    {
      id: "actions",
      header: "",
      accessorKey: "id",
      cell: (row) => (
        <div className="flex justify-end pr-4">
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => setEditingId(row.id)}>
                <Settings className="w-4 h-4 mr-2" />
                <span>Edit Workflow</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <ArrowUpRight className="w-4 h-4 mr-2" />
                <span>View Report</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    }
  ]

  return (
    <div className="flex-1 flex flex-col p-8 md:p-12 h-full overflow-hidden">
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div>
          <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight mb-2">Automations</h1>
          <p className="text-sm text-adu-text-muted font-light">
            Set up "set and forget" workflows to nurture clients automatically.
          </p>
        </div>
        <div className="flex gap-3">
          {editingId && (
             <Button variant="outline" onClick={() => setEditingId(null)}>Back to List</Button>
          )}
          <Button className="rounded-xl" onClick={() => setEditingId("new")}>
            <Zap className="w-4 h-4" />
            Create Automation
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col">
        {editingId ? (
          <AutomationCanvas />
        ) : (
          <div className="flex-1 min-h-0 bg-adu-surface border border-adu-border rounded-xl overflow-hidden flex flex-col">
            <div className="flex-1 overflow-auto">
              <DataTable
                columns={columns}
                data={data}
                loading={loading}
                keyAccessor={(row) => row.id}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
