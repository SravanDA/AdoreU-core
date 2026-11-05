"use client"

import { useState, useEffect, useCallback } from "react"
import { CatalogDetailShell, type CatalogDetailTab } from "../shared/catalog-detail-shell"
import { ActivityTimeline, type ActivityEvent } from "../shared/activity-timeline"
import { AnalyticsSummaryCards } from "../shared/analytics-summary"
import { 
  getServiceAction, 
  deleteServiceAction, 
  duplicateServiceAction, 
  deactivateServiceAction,
  updateServiceProductsAction 
} from "../../actions/service.actions"
import { listProductsAction } from "@/domains/catalog/inventory/actions/inventory.actions"
import { getEntityAuditLogsAction } from "@/platform/compliance/actions/audit.actions"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Loader2, Plus, Trash2, Package, Sparkles, TrendingUp, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import type { ServiceWithCategory } from "../../types/service.types"

interface ServiceDetailViewProps {
  serviceId: string
  onBack: () => void
}

export function ServiceDetailView({ serviceId, onBack }: ServiceDetailViewProps) {
  const [service, setService] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([])

  // Consumables State
  const [consumableCatalog, setConsumableCatalog] = useState<any[]>([])
  const [consumables, setConsumables] = useState<{ productId: string; quantityConsumed: number; product?: any }[]>([])
  const [selectedProductId, setSelectedProductId] = useState("none")
  const [newQuantity, setNewQuantity] = useState("")
  const [savingConsumables, setSavingConsumables] = useState(false)

  const fetchService = useCallback(async () => {
    setLoading(true)
    const [result, prodResult, auditResult] = await Promise.all([
      getServiceAction(serviceId),
      listProductsAction("consumable"),
      getEntityAuditLogsAction(serviceId, "service")
    ])

    if (result.success) {
      const data = result.data as any
      setService(data)
      if (data.serviceProducts) {
        setConsumables(data.serviceProducts.map((sp: any) => ({
          productId: sp.productId,
          quantityConsumed: Number(sp.quantityConsumed),
          product: sp.product
        })))
      }
    }

    if (prodResult.success && prodResult.data) {
      setConsumableCatalog(prodResult.data as any[])
    }

    if (auditResult.success && auditResult.data && auditResult.data.length > 0) {
      setActivityEvents(auditResult.data.map((log: any) => ({
        id: log.id,
        type: log.action,
        timestamp: new Date(log.timestamp),
        performedBy: log.performedBy || "System"
      })))
    } else if (result.success && result.data) {
      setActivityEvents([{ id: "1", type: "service.created", timestamp: new Date((result.data as any).createdAt), performedBy: "System" }])
    }

    setLoading(false)
  }, [serviceId])

  useEffect(() => {
    fetchService()
  }, [fetchService])

  const handleAddConsumable = async () => {
    if (selectedProductId === "none" || !newQuantity || isNaN(Number(newQuantity)) || Number(newQuantity) <= 0) {
      toast.error("Please select a product and enter a valid quantity")
      return
    }

    const prod = consumableCatalog.find(p => p.id === selectedProductId)
    const updated = [
      ...consumables.filter(c => c.productId !== selectedProductId),
      {
        productId: selectedProductId,
        quantityConsumed: Number(newQuantity),
        product: prod
      }
    ]

    setSavingConsumables(true)
    const res = await updateServiceProductsAction(
      serviceId, 
      updated.map(u => ({ productId: u.productId, quantityConsumed: u.quantityConsumed }))
    )
    setSavingConsumables(false)

    if (res.success) {
      setConsumables(updated)
      setSelectedProductId("none")
      setNewQuantity("")
      toast.success("Backbar recipe updated")
    } else {
      toast.error(res.error || "Failed to update backbar recipe")
    }
  }

  const handleRemoveConsumable = async (productId: string) => {
    const updated = consumables.filter(c => c.productId !== productId)
    setSavingConsumables(true)
    const res = await updateServiceProductsAction(
      serviceId, 
      updated.map(u => ({ productId: u.productId, quantityConsumed: u.quantityConsumed }))
    )
    setSavingConsumables(false)

    if (res.success) {
      setConsumables(updated)
      toast.success("Consumable removed from recipe")
    } else {
      toast.error(res.error || "Failed to remove consumable")
    }
  }

  const handleDelete = async () => {
    await deleteServiceAction(serviceId)
    setDeleteOpen(false)
    onBack()
  }

  const handleDuplicate = async () => {
    await duplicateServiceAction(serviceId)
    onBack()
  }

  if (loading || !service) {
    return (
      <div className="flex items-center justify-center h-full bg-adu-background">
        <Loader2 className="w-5 h-5 animate-spin text-adu-text-secondary" />
      </div>
    )
  }

  // Cost & Profit calculations
  const totalCost = consumables.reduce((sum, c) => {
    const prod = c.product || consumableCatalog.find(p => p.id === c.productId)
    const cost = prod?.costPrice ? Number(prod.costPrice) : 0
    return sum + (cost * c.quantityConsumed)
  }, 0)

  const servicePrice = Number(service.price) || 0
  const grossProfit = servicePrice - totalCost
  const marginPercent = servicePrice > 0 ? ((grossProfit / servicePrice) * 100).toFixed(1) : "0.0"

  const tabs: CatalogDetailTab[] = [
    {
      id: "overview",
      label: "Overview",
      content: (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-adu-text">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">Service Name</Label>
                  <p className="text-adu-text text-base font-medium">{service.name}</p>
                </div>
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">Category</Label>
                  <p className="text-adu-text text-base">{service.category?.name || "Uncategorized"}</p>
                </div>
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">Description</Label>
                  <p className="text-adu-text text-base">{service.description || "No description provided."}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-adu-text">Pricing & Duration</h3>
              <div className="space-y-4 bg-adu-surface border border-adu-border rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Duration</span>
                  <span className="text-adu-text font-medium">{service.durationMinutes} minutes</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Price Type</span>
                  <span className="text-adu-text font-medium capitalize">{service.priceType?.replace("_", " ") || "Fixed"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Price</span>
                  <CurrencyDisplay amount={servicePrice} className="text-adu-text font-medium text-lg" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "consumables",
      label: "Backbar Consumables (Recipe)",
      content: (
        <div className="space-y-6">
          {/* Profit & Backbar Cost Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-[14px] bg-adu-surface border border-adu-border space-y-1">
              <span className="text-xs text-adu-text-secondary">Backbar Cost / Service</span>
              <div className="text-lg font-semibold text-rose-400">
                <CurrencyDisplay amount={totalCost} />
              </div>
              <p className="text-[10px] text-adu-text-muted">Auto-depleted from inventory on checkout</p>
            </div>

            <div className="p-4 rounded-[14px] bg-adu-surface border border-adu-border space-y-1">
              <span className="text-xs text-adu-text-secondary">Gross Profit</span>
              <div className="text-lg font-semibold text-emerald-400">
                <CurrencyDisplay amount={grossProfit} />
              </div>
              <p className="text-[10px] text-adu-text-muted">Retail price minus consumable cost</p>
            </div>

            <div className="p-4 rounded-[14px] bg-adu-surface border border-adu-border space-y-1">
              <span className="text-xs text-adu-text-secondary">Profit Margin</span>
              <div className="text-lg font-semibold text-purple-400">
                {marginPercent}%
              </div>
              <p className="text-[10px] text-adu-text-muted">Direct backbar margin</p>
            </div>
          </div>

          {/* Consumables List */}
          <div className="rounded-[16px] bg-adu-surface border border-adu-border p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-adu-text">Product Recipe Components</h4>
                <p className="text-xs text-adu-text-secondary">
                  Specify professional consumables deducted every time this service is checked out.
                </p>
              </div>
              <span className="text-xs text-adu-text-muted">
                {consumables.length} item{consumables.length !== 1 ? "s" : ""} linked
              </span>
            </div>

            {consumables.length === 0 ? (
              <div className="p-8 rounded-[12px] bg-adu-background border border-dashed border-adu-border text-center space-y-2">
                <Package className="w-6 h-6 text-adu-text-muted mx-auto" />
                <p className="text-sm text-adu-text font-medium">No consumables linked to this service</p>
                <p className="text-xs text-adu-text-secondary max-w-sm mx-auto">
                  Add backbar hair colors, developers, massage oils, or waxing supplies to automatically track usage and prevent stock leakage.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-adu-border/60 rounded-[12px] bg-adu-background border border-adu-border overflow-hidden">
                {consumables.map((c) => {
                  const prod = c.product || consumableCatalog.find(p => p.id === c.productId)
                  const unitCost = prod?.costPrice ? Number(prod.costPrice) : 0
                  const lineCost = unitCost * c.quantityConsumed
                  const currentStock = prod?.inventoryItem?.currentStock ? Number(prod.inventoryItem.currentStock) : 0

                  return (
                    <div key={c.productId} className="p-3.5 flex items-center justify-between hover:bg-adu-surface/50 transition-colors">
                      <div className="space-y-0.5">
                        <p className="text-xs font-medium text-adu-text">{prod?.name || "Consumable Product"}</p>
                        <div className="flex items-center gap-3 text-[11px] text-adu-text-secondary">
                          <span>Quantity: <strong className="text-adu-text">{c.quantityConsumed} {prod?.unitOfMeasure || "unit"}</strong></span>
                          <span>•</span>
                          <span>Cost: <CurrencyDisplay amount={lineCost} /></span>
                          <span>•</span>
                          <span className={currentStock <= 5 ? "text-amber-400 font-medium" : "text-adu-text-muted"}>
                            Current Backbar Stock: {currentStock}
                          </span>
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveConsumable(c.productId)}
                        disabled={savingConsumables}
                        className="h-8 w-8 p-0 text-adu-text-muted hover:text-rose-400 hover:bg-rose-500/10 rounded-full"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Add Consumable Form */}
            <div className="pt-2 border-t border-adu-border flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[200px]">
                <Label className="text-xs text-adu-text-secondary mb-1.5 block">Select Professional Consumable</Label>
                <Select value={selectedProductId} onValueChange={(val) => setSelectedProductId(val || "none")}>
                  <SelectTrigger className="h-9 bg-adu-background border-adu-border text-xs text-adu-text rounded-[10px]">
                    <SelectValue placeholder="Choose product from inventory..." />
                  </SelectTrigger>
                  <SelectContent className="bg-adu-background border-adu-border rounded-[10px] max-h-64">
                    <SelectItem value="none">Choose consumable product...</SelectItem>
                    {consumableCatalog.map(p => (
                      <SelectItem key={p.id} value={p.id} className="text-xs text-adu-text">
                        {p.name} ({p.unitOfMeasure || "unit"}) — Cost: ₹{Number(p.costPrice || 0).toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-28">
                <Label className="text-xs text-adu-text-secondary mb-1.5 block">Qty Consumed</Label>
                <Input
                  type="number"
                  placeholder="e.g. 40"
                  step="any"
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(e.target.value)}
                  className="h-9 bg-adu-background border-adu-border text-xs text-adu-text rounded-[10px]"
                />
              </div>

              <Button
                type="button"
                onClick={handleAddConsumable}
                disabled={savingConsumables || selectedProductId === "none" || !newQuantity}
                className="h-9 px-4 bg-adu-neon text-white rounded-[10px] text-xs font-medium"
              >
                {savingConsumables ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><Plus className="w-3.5 h-3.5 mr-1" /> Add Component</>}
              </Button>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "analytics",
      label: "Analytics",
      content: (
        <div className="space-y-8">
          <AnalyticsSummaryCards 
            metrics={[
              { id: "1", label: "Total Bookings", value: "142", trend: 12 },
              { id: "2", label: "Revenue (30d)", value: "₹2,100", trend: 8 },
              { id: "3", label: "Consumable Cost", value: `₹${(totalCost * 142).toFixed(0)}`, trend: 0 },
              { id: "4", label: "Gross Margin", value: `${marginPercent}%`, trend: 2.1 },
            ]}
          />
        </div>
      )
    },
    {
      id: "activity",
      label: "Activity History",
      content: (
        <div className="max-w-2xl">
          <ActivityTimeline events={activityEvents.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())} />
        </div>
      )
    }
  ]

  return (
    <>
      <CatalogDetailShell
        title={service.name}
        subtitle={service.category?.name}
        status={{ 
          label: service.deletedAt ? "Deleted" : service.isActive ? "Active" : "Inactive", 
          variant: service.deletedAt ? "error" : service.isActive ? "success" : "default" 
        }}
        onBack={onBack}
        tabs={tabs}
        actions={{
          onEdit: () => { window.location.href = `/catalog/services/${serviceId}/edit` },
          onDuplicate: handleDuplicate,
          onArchive: async () => {
            await deactivateServiceAction(serviceId)
            fetchService()
          },
          onDelete: () => setDeleteOpen(true),
        }}
      />
      
      <DestructiveActionDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Service"
        impact="Are you sure you want to delete this service? It will no longer be available for booking."
        onConfirm={handleDelete}
        actionLabel="Delete Service"
      />
    </>
  )
}
