"use client"

import { useState, useEffect, useCallback } from "react"
import { CatalogDetailShell, type CatalogDetailTab } from "../shared/catalog-detail-shell"
import { ActivityTimeline, type ActivityEvent } from "../shared/activity-timeline"
import { AnalyticsSummaryCards } from "../shared/analytics-summary"
import { getServiceAction, deleteServiceAction, duplicateServiceAction, deactivateServiceAction } from "../../actions/service.actions"
import { getEntityAuditLogsAction } from "@/platform/compliance/actions/audit.actions"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Loader2 } from "lucide-react"
import type { ServiceWithCategory } from "../../types/service.types"

interface ServiceDetailViewProps {
  serviceId: string
  onBack: () => void
}

export function ServiceDetailView({ serviceId, onBack }: ServiceDetailViewProps) {
  const [service, setService] = useState<ServiceWithCategory | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([])

  const fetchService = useCallback(async () => {
    setLoading(true)
    const result = await getServiceAction(serviceId)
    if (result.success) {
      const data = result.data as any
      setService(data)
      const auditResult = await getEntityAuditLogsAction(serviceId, "service")
      if (auditResult.success && auditResult.data && auditResult.data.length > 0) {
        setActivityEvents(auditResult.data.map((log: any) => ({
          id: log.id,
          type: log.action,
          timestamp: new Date(log.timestamp),
          performedBy: log.performedBy || "System"
        })))
      } else {
        // Fallback to creation event if no audit logs
        setActivityEvents([{ id: "1", type: "service.created", timestamp: new Date(data.createdAt), performedBy: "System" }])
      }
    }
    setLoading(false)
  }, [serviceId])

  useEffect(() => {
    fetchService()
  }, [fetchService])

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
                  <Label className="text-adu-text-secondary mb-1 block">Service Name</Label>
                  <p className="text-adu-text text-base">{service.name}</p>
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
                  <span className="text-adu-text font-medium capitalize">{service.priceType.replace("_", " ")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Price</span>
                  <CurrencyDisplay amount={Number(service.price)} className="text-adu-text font-medium text-lg" />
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
              { id: "1", label: "Total Bookings", value: "142", trend: 12 },
              { id: "2", label: "Revenue (30d)", value: "$2,100", trend: 8 },
              { id: "3", label: "Avg. Rating", value: "4.8", trend: 0 },
              { id: "4", label: "No-show Rate", value: "2.1%", trend: -1.5 },
            ]}
          />
          <div className="h-64 border border-adu-border rounded-xl flex items-center justify-center text-adu-text-muted bg-adu-surface">
            Sales trend chart will appear here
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
