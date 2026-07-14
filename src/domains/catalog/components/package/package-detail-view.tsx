"use client"

import { useState, useEffect, useCallback } from "react"
import { CatalogDetailShell, type CatalogDetailTab } from "../shared/catalog-detail-shell"
import { ActivityTimeline, type ActivityEvent } from "../shared/activity-timeline"
import { AnalyticsSummaryCards } from "../shared/analytics-summary"
import { getPackageAction, deactivatePackageAction, duplicatePackageAction } from "../../actions/package.actions"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { Label } from "@/components/ui/label"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Loader2 } from "lucide-react"
import type { Package } from "../../types/package.types"

interface PackageDetailViewProps {
  packageId: string
  onBack: () => void
}

export function PackageDetailView({ packageId, onBack }: PackageDetailViewProps) {
  const [pkg, setPkg] = useState<Package | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([])

  const fetchPackage = useCallback(async () => {
    setLoading(true)
    const result = await getPackageAction(packageId)
    if (result.success) {
      const data = result.data as any
      setPkg(data)
      
      setActivityEvents([
        { id: "1", type: "package.created", timestamp: new Date(data.createdAt), performedBy: "Admin" },
        ...(data.updatedAt !== data.createdAt ? [{ id: "2", type: "package.updated", timestamp: new Date(data.updatedAt), performedBy: "Admin" }] : []),
      ])
    }
    setLoading(false)
  }, [packageId])

  useEffect(() => {
    fetchPackage()
  }, [fetchPackage])

  const handleDelete = async () => {
    await deactivatePackageAction(packageId)
    setDeleteOpen(false)
    onBack()
  }

  const handleDuplicate = async () => {
    await duplicatePackageAction(packageId)
    onBack()
  }

  if (loading || !pkg) {
    return (
      <div className="flex items-center justify-center h-full bg-adu-background">
        <Loader2 className="w-8 h-8 animate-spin text-adu-text-secondary" />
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
                  <Label className="text-adu-text-secondary mb-1 block">Package Name</Label>
                  <p className="text-adu-text text-base">{pkg.name}</p>
                </div>
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">Description</Label>
                  <p className="text-adu-text text-base">{pkg.description || "No description provided."}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-adu-text">Pricing & Validity</h3>
              <div className="space-y-4 bg-adu-surface border border-adu-border rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Validity</span>
                  <span className="text-adu-text font-medium">{pkg.validityDays ? `${pkg.validityDays} days` : "No expiry"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Price</span>
                  <CurrencyDisplay amount={Number(pkg.price)} className="text-adu-text font-medium text-lg" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4 pt-4 border-t border-adu-border">
            <h3 className="text-lg font-medium text-adu-text">Included Sessions</h3>
            {pkg.benefits.length === 0 ? (
              <p className="text-adu-text-secondary">No sessions defined.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {pkg.benefits.map((benefit) => (
                  <div key={benefit.id} className="bg-adu-surface border border-adu-border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-adu-text-secondary capitalize text-sm">Service Allowance</span>
                      {benefit.categoryId ? (
                        <span className="text-micro uppercase tracking-wider bg-adu-surface0 text-adu-text px-2 py-0.5 rounded-full">Specific Category</span>
                      ) : benefit.serviceId ? (
                        <span className="text-micro uppercase tracking-wider bg-adu-surface0 text-adu-text px-2 py-0.5 rounded-full">Specific Service</span>
                      ) : (
                        <span className="text-micro uppercase tracking-wider bg-adu-surface text-adu-text-secondary px-2 py-0.5 rounded-full">All Services</span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-adu-text font-medium text-xl">{Number(benefit.value)}</span>
                      <span className="text-adu-text-secondary text-sm">sessions included</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
              { id: "1", label: "Total Sold", value: "124", trend: 15 },
              { id: "2", label: "Revenue", value: "$18,500", trend: 22 },
              { id: "3", label: "Outstanding Sessions", value: "420" },
              { id: "4", label: "Redemption Rate", value: "85%", trend: 2 },
            ]}
          />
          <div className="h-64 border border-adu-border rounded-xl flex items-center justify-center text-adu-text-muted bg-adu-surface">
            Package sales chart will appear here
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
        title={pkg.name}
        status={{ 
          label: pkg.isActive ? "Active" : "Inactive", 
          variant: pkg.isActive ? "success" : "default" 
        }}
        onBack={onBack}
        tabs={tabs}
        actions={{
          onEdit: () => {}, 
          onDuplicate: handleDuplicate,
          onArchive: () => setDeleteOpen(true),
        }}
      />
      
      <DestructiveActionDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Deactivate Package"
        impact="Are you sure you want to deactivate this package? It will no longer be available for purchase."
        onConfirm={handleDelete}
        actionLabel="Deactivate"
      />
    </>
  )
}
