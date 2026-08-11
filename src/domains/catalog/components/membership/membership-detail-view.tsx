"use client"

import { useState, useEffect, useCallback } from "react"
import { CatalogDetailShell, type CatalogDetailTab } from "../shared/catalog-detail-shell"
import { ActivityTimeline, type ActivityEvent } from "../shared/activity-timeline"
import { AnalyticsSummaryCards } from "../shared/analytics-summary"
import { getMembershipAction, deactivateMembershipAction, duplicateMembershipAction } from "../../actions/membership.actions"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { Label } from "@/components/ui/label"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Loader2, Info, CreditCard, Sparkles } from "lucide-react"
import { motion } from "framer-motion"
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
        <Loader2 className="w-5 h-5 animate-spin text-adu-text-secondary" />
      </div>
    )
  }

  const tabs: CatalogDetailTab[] = [
    {
      id: "overview",
      label: "Overview",
      content: (
        <motion.div 
          className="space-y-8"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
          }}
        >
          <div className="flex flex-col md:flex-row gap-8">
            <motion.div 
              className="w-full md:w-1/3 space-y-4"
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
            >
              <h3 className="text-lg font-medium text-adu-text">Card Design</h3>
              {membership.assetArtworkUrl ? (
                <div className="aspect-[860/540] w-full relative bg-adu-surface rounded-[4%]/[6.5%] overflow-hidden shadow-subtle-2 border border-adu-border/50 group">
                  <img src={membership.assetArtworkUrl} alt="Membership Card" className="absolute inset-0 w-full h-full object-cover" />
                  {/* Glossy reflection overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                </div>
              ) : (
                <div className="aspect-[860/540] w-full relative bg-adu-tint/[0.06] rounded-[4%]/[6.5%] border border-dashed border-adu-border flex items-center justify-center">
                  <span className="text-adu-text-muted text-sm font-medium uppercase tracking-tight">No design selected</span>
                </div>
              )}
            </motion.div>

            <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <motion.div 
                className="space-y-4"
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
              >
                <div className="flex items-center gap-2 text-adu-text">
                  <Info className="w-5 h-5 text-adu-neon" />
                  <h3 className="text-lg font-medium">Basic Information</h3>
                </div>
                <div className="space-y-5 bg-adu-surface border border-adu-border rounded-[12px] p-6 shadow-subtle hover:shadow-md hover:border-adu-text-muted/30 transition-all">
                  <div>
                    <Label className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted mb-1 block">Membership Name</Label>
                    <p className="text-adu-text text-base font-medium">{membership.name}</p>
                  </div>
                  <div>
                    <Label className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted mb-1 block">Description</Label>
                    <p className="text-adu-text text-[15px] leading-relaxed">{membership.description || "No description provided."}</p>
                  </div>
                </div>
              </motion.div>
              
              <motion.div 
                className="space-y-4"
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
              >
                <div className="flex items-center gap-2 text-adu-text">
                  <CreditCard className="w-5 h-5 text-adu-neon" />
                  <h3 className="text-lg font-medium">Pricing & Billing</h3>
                </div>
                <div className="space-y-5 bg-adu-surface border border-adu-border rounded-[12px] p-6 shadow-subtle hover:shadow-md hover:border-adu-text-muted/30 transition-all h-[calc(100%-44px)]">
                  <div>
                    <Label className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted mb-1 block">Billing Cycle</Label>
                    <span className="inline-flex items-center text-[13px] font-medium bg-adu-surface0 text-adu-text px-3 py-1 rounded-full capitalize">
                      {membership.billingCycle}
                    </span>
                  </div>
                  <div>
                    <Label className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted mb-1 block">Price</Label>
                    <CurrencyDisplay amount={Number(membership.price)} className="text-adu-text font-medium text-lg tracking-tight tracking-tight" />
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          
          <motion.div 
            className="space-y-4 pt-4 border-t border-adu-border"
            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
          >
            <div className="flex items-center gap-2 text-adu-text">
              <Sparkles className="w-5 h-5 text-adu-neon" />
              <h3 className="text-lg font-medium">Included Benefits</h3>
            </div>
            
            {membership.benefits.length === 0 ? (
              <div className="bg-adu-tint/[0.06] border border-adu-border border-dashed rounded-[12px] p-8 text-center">
                <p className="text-adu-text-secondary text-[15px]">No benefits defined for this membership.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {membership.benefits.map((benefit) => (
                  <div key={benefit.id} className="bg-adu-surface border border-adu-border rounded-xl p-5 shadow-subtle hover:border-adu-text-muted/30 transition-colors relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-adu-neon opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-adu-text-secondary capitalize text-sm font-medium">{benefit.benefitType.replace("_", " ")}</span>
                      {benefit.categoryId ? (
                        <span className="text-[10px] uppercase tracking-tight font-medium bg-adu-surface0 text-adu-text px-2 py-1 rounded-full">Category</span>
                      ) : benefit.serviceId ? (
                        <span className="text-[10px] uppercase tracking-tight font-medium bg-adu-surface0 text-adu-text px-2 py-1 rounded-full">Service</span>
                      ) : (
                        <span className="text-[10px] uppercase tracking-tight font-medium bg-adu-surface0/50 text-adu-text-secondary px-2 py-1 rounded-full">All Services</span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-adu-text font-medium text-base tracking-tight">
                        {benefit.benefitType === "discount" ? `${Number(benefit.value)}% off` : 
                         benefit.benefitType === "wallet_credit" ? `$${Number(benefit.value)} credit` : 
                         `${Number(benefit.value)} included`}
                      </span>
                      {benefit.maxUsesPerCycle && (
                        <span className="text-adu-text-muted text-[13px] font-medium">({benefit.maxUsesPerCycle}/cycle)</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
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
          <div className="h-64 border border-adu-border rounded-xl flex items-center justify-center text-adu-text-muted bg-adu-surface">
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
          onEdit: () => { window.location.href = `/catalog/memberships/${membershipId}/edit` }, 
          onDuplicate: handleDuplicate,
          onArchive: async () => {
            await deactivateMembershipAction(membershipId)
            fetchMembership()
          },
          onDelete: () => setDeleteOpen(true),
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
