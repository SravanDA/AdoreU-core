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
        <Loader2 className="w-8 h-8 animate-spin text-white/50" />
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
              <h3 className="text-lg font-medium text-white">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-white/60 mb-1 block">Package Name</Label>
                  <p className="text-white text-base">{pkg.name}</p>
                </div>
                <div>
                  <Label className="text-white/60 mb-1 block">Description</Label>
                  <p className="text-white text-base">{pkg.description || "No description provided."}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-white">Pricing & Validity</h3>
              <div className="space-y-4 bg-white/[0.02] border border-white/5 rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Validity</span>
                  <span className="text-white font-medium">{pkg.validityDays ? `${pkg.validityDays} days` : "No expiry"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Price</span>
                  <CurrencyDisplay amount={Number(pkg.price)} className="text-white font-medium text-lg" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4 pt-4 border-t border-white/10">
            <h3 className="text-lg font-medium text-white">Included Sessions</h3>
            {pkg.benefits.length === 0 ? (
              <p className="text-white/50">No sessions defined.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {pkg.benefits.map((benefit) => (
                  <div key={benefit.id} className="bg-white/[0.02] border border-white/5 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-white/60 capitalize text-sm">Service Allowance</span>
                      {benefit.categoryId ? (
                        <span className="text-micro uppercase tracking-wider bg-white/10 text-white/80 px-2 py-0.5 rounded-full">Specific Category</span>
                      ) : benefit.serviceId ? (
                        <span className="text-micro uppercase tracking-wider bg-white/10 text-white/80 px-2 py-0.5 rounded-full">Specific Service</span>
                      ) : (
                        <span className="text-micro uppercase tracking-wider bg-white/5 text-white/50 px-2 py-0.5 rounded-full">All Services</span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-white font-medium text-xl">{Number(benefit.value)}</span>
                      <span className="text-white/50 text-sm">sessions included</span>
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
          <div className="h-64 border border-white/10 rounded-xl flex items-center justify-center text-white/40 bg-white/[0.02]">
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
