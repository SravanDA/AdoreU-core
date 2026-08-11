"use client"

import { useState, useEffect, useCallback } from "react"
import { CatalogDetailShell, type CatalogDetailTab } from "../shared/catalog-detail-shell"
import { ActivityTimeline, type ActivityEvent } from "../shared/activity-timeline"
import { AnalyticsSummaryCards } from "../shared/analytics-summary"
import { getProductAction, deleteProductAction, duplicateProductAction, deactivateProductAction } from "../../actions/product.actions"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { Label } from "@/components/ui/label"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Loader2 } from "lucide-react"
import type { ProductWithCategory } from "../../types/product.types"

interface ProductDetailViewProps {
  productId: string
  onBack: () => void
}

export function ProductDetailView({ productId, onBack }: ProductDetailViewProps) {
  const [product, setProduct] = useState<ProductWithCategory | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([])
  const [analytics, setAnalytics] = useState<any>(null)

  const fetchProduct = useCallback(async () => {
    setLoading(true)
    const [result, analyticsRes] = await Promise.all([
      getProductAction(productId),
      import("../../actions/product.actions").then(m => m.getProductAnalyticsAction(productId))
    ])
    if (result.success) {
      const data = result.data as any
      setProduct(data)
      
      setActivityEvents([
        { id: "1", type: "product.created", timestamp: new Date(data.createdAt), performedBy: "Admin" },
        ...(data.updatedAt !== data.createdAt ? [{ id: "2", type: "product.updated", timestamp: new Date(data.updatedAt), performedBy: "Admin" }] : []),
      ])
    }
    if (analyticsRes.success) setAnalytics(analyticsRes.data)
    setLoading(false)
  }, [productId])

  useEffect(() => {
    fetchProduct()
  }, [fetchProduct])

  const handleDelete = async () => {
    await deleteProductAction(productId)
    setDeleteOpen(false)
    onBack()
  }

  const handleDuplicate = async () => {
    await duplicateProductAction(productId)
    onBack()
  }

  if (loading || !product) {
    return (
      <div className="flex items-center justify-center h-full bg-adu-background">
        <Loader2 className="w-5 h-5 animate-spin text-adu-text-secondary" />
      </div>
    )
  }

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
                  <Label className="text-adu-text-secondary mb-1 block">Product Name</Label>
                  <p className="text-adu-text text-base">{product.name}</p>
                </div>
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">Category</Label>
                  <p className="text-adu-text text-base">{product.category?.name || "Uncategorized"}</p>
                </div>
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">SKU</Label>
                  <p className="text-adu-text text-base">{product.sku || "—"}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-adu-text-secondary mb-1 block">Brand</Label>
                    <p className="text-adu-text text-base">{product.brand || "—"}</p>
                  </div>
                  <div>
                    <Label className="text-adu-text-secondary mb-1 block">Supplier</Label>
                    <p className="text-adu-text text-base">{product.supplier || "—"}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">Barcode</Label>
                  <p className="text-adu-text text-base">{product.barcode || "—"}</p>
                </div>
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">Description</Label>
                  <p className="text-adu-text text-base">{product.description || "No description provided."}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-adu-text">Pricing & Tax</h3>
              <div className="space-y-4 bg-adu-surface border border-adu-border rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Cost Price</span>
                  <CurrencyDisplay amount={Number(product.costPrice || 0)} className="text-adu-text font-medium" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Retail Price</span>
                  <CurrencyDisplay amount={Number(product.price)} className="text-adu-text font-medium text-lg" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Margin</span>
                  <span className="text-adu-success/70 font-medium">
                    {product.costPrice && Number(product.costPrice) > 0 
                      ? `${(((Number(product.price) - Number(product.costPrice)) / Number(product.price)) * 100).toFixed(1)}%`
                      : "100%"}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-adu-border">
                  <span className="text-adu-text-secondary">Taxable</span>
                  <span className="text-adu-text font-medium">{product.taxRate && Number(product.taxRate) > 0 ? "Yes" : "No"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Staff Commissions</span>
                  <span className="text-adu-text font-medium">{product.commissionEnabled ? "Enabled" : "Disabled"}</span>
                </div>
              </div>
              
              <h3 className="text-lg font-medium text-adu-text pt-4">Inventory Settings</h3>
              <div className="space-y-4 bg-adu-surface border border-adu-border rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Inventory Tracking</span>
                  <span className="text-adu-text font-medium">{product.trackInventory ? "Tracked" : "Not Tracked"}</span>
                </div>
              </div>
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
              { id: "1", label: "Margin Contribution", value: analytics?.marginContribution ? `${analytics.marginContribution}%` : "—" },
              { id: "2", label: "Weeks of Cover", value: analytics?.weeksOfCover ? `${analytics.weeksOfCover}W` : "—" },
              { id: "3", label: "Wastage Rate", value: analytics?.wastageRate ? `${analytics.wastageRate}%` : "—", trend: -1 },
              { id: "4", label: "Current Stock", value: analytics?.stockLevel || "—" },
            ]}
          />
          <div className="h-64 border border-adu-border rounded-xl flex items-center justify-center text-adu-text-muted bg-adu-surface">
            Product sales chart will appear here
          </div>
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
        title={product.name}
        subtitle={product.sku || undefined}
        status={{ 
          label: product.isActive ? "Active" : "Inactive", 
          variant: product.isActive ? "success" : "default" 
        }}
        onBack={onBack}
        tabs={tabs}
        actions={{
          onEdit: () => { window.location.href = `/catalog/products/${productId}/edit` }, 
          onDuplicate: handleDuplicate,
          onArchive: async () => {
            await deactivateProductAction(productId)
            fetchProduct()
          },
          onDelete: () => setDeleteOpen(true),
        }}
      />
      
      <DestructiveActionDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Product"
        impact="Are you sure you want to delete this product? It will be removed from your catalog."
        onConfirm={handleDelete}
        actionLabel="Delete"
      />
    </>
  )
}
