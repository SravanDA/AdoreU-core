"use client"

import { useState, useEffect, useCallback } from "react"
import { CatalogDetailShell, type CatalogDetailTab } from "../shared/catalog-detail-shell"
import { ActivityTimeline, type ActivityEvent } from "../shared/activity-timeline"
import { AnalyticsSummaryCards } from "../shared/analytics-summary"
import { getMembershipAction, deactivateMembershipAction, duplicateMembershipAction } from "../../actions/membership.actions"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { Label } from "@/components/ui/label"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Loader2 } from "lucide-react"
import type { Membership } from "../../types/membership.types"

interface MembershipDetailViewProps {
  membershipId: string
  onBack: () => void
}

export function MembershipDetailView({ membershipId, onBack }: MembershipDetailViewProps) {
  const [membership, setMembership] = useState<Membership | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([])

  const fetchMembership = useCallback(async () => {
    setLoading(true)
    const result = await getMembershipAction(membershipId)
    if (result.success) {
      const data = result.data as any
      setMembership(data)
      
      setActivityEvents([
        { id: "1", type: "membership.created", timestamp: new Date(data.createdAt), performedBy: "Admin" },
        ...(data.updatedAt !== data.createdAt ? [{ id: "2", type: "membership.updated", timestamp: new Date(data.updatedAt), performedBy: "Admin" }] : []),
      ])
    }
    setLoading(false)
  }, [membershipId])

  useEffect(() => {
    fetchMembership()
  }, [fetchMembership])

  const handleDelete = async () => {
    await deactivateMembershipAction(membershipId)
    setDeleteOpen(false)
    onBack()
  }

  const handleDuplicate = async () => {
    await duplicateMembershipAction(membershipId)
    onBack()
  }

  if (loading || !membership) {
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
                  <Label className="text-white/60 mb-1 block">Membership Name</Label>
                  <p className="text-white text-base">{membership.name}</p>
                </div>
                <div>
                  <Label className="text-white/60 mb-1 block">Description</Label>
                  <p className="text-white text-base">{membership.description || "No description provided."}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-white">Pricing & Billing</h3>
              <div className="space-y-4 bg-white/[0.02] border border-white/5 rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Billing Cycle</span>
                  <span className="text-white font-medium capitalize">{membership.billingCycle}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Price</span>
                  <CurrencyDisplay amount={Number(membership.price)} className="text-white font-medium text-lg" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4 pt-4 border-t border-white/10">
            <h3 className="text-lg font-medium text-white">Included Benefits</h3>
            {membership.benefits.length === 0 ? (
              <p className="text-white/50">No benefits defined.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {membership.benefits.map((benefit) => (
                  <div key={benefit.id} className="bg-white/[0.02] border border-white/5 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-white/60 capitalize text-sm">{benefit.benefitType.replace("_", " ")}</span>
                      {benefit.categoryId ? (
                        <span className="text-micro uppercase tracking-wider bg-white/10 text-white/80 px-2 py-0.5 rounded-full">Specific Category</span>
                      ) : benefit.serviceId ? (
                        <span className="text-micro uppercase tracking-wider bg-white/10 text-white/80 px-2 py-0.5 rounded-full">Specific Service</span>
                      ) : (
                        <span className="text-micro uppercase tracking-wider bg-white/5 text-white/50 px-2 py-0.5 rounded-full">All Services</span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-white font-medium text-lg">
                        {benefit.benefitType === "discount" ? `${Number(benefit.value)}% off` : 
                         benefit.benefitType === "wallet_credit" ? `$${Number(benefit.value)} credit` : 
                         `${Number(benefit.value)} included`}
                      </span>
                      {benefit.maxUsesPerCycle && (
                        <span className="text-white/40 text-sm">({benefit.maxUsesPerCycle}/cycle)</span>
                      )}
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
              { id: "1", label: "Active Members", value: "42", trend: 5 },
              { id: "2", label: "MRR", value: "$2,100", trend: 12 },
              { id: "3", label: "Churn Rate", value: "2.5%", trend: -0.5 },
              { id: "4", label: "Avg. LTV", value: "$1,200", trend: 2 },
            ]}
          />
          <div className="h-64 border border-white/10 rounded-xl flex items-center justify-center text-white/40 bg-white/[0.02]">
            Membership growth chart will appear here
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
        title={membership.name}
        status={{ 
          label: membership.isActive ? "Active" : "Inactive", 
          variant: membership.isActive ? "success" : "default" 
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
        title="Deactivate Membership"
        impact="Are you sure you want to deactivate this membership? Active members will continue, but no new members can purchase this."
        onConfirm={handleDelete}
        actionLabel="Deactivate"
      />
    </>
  )
}
