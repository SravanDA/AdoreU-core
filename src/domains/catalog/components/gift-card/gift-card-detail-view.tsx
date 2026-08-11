"use client"

import { useState, useEffect, useCallback } from "react"
import { format } from "date-fns"
import { CatalogDetailShell, type CatalogDetailTab } from "../shared/catalog-detail-shell"
import { ActivityTimeline, type ActivityEvent } from "../shared/activity-timeline"
import { AnalyticsSummaryCards } from "../shared/analytics-summary"
import { getGiftCardAction, duplicateGiftCardAction, deactivateGiftCardAction } from "../../actions/gift-card.actions"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { Label } from "@/components/ui/label"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Loader2, Copy, Info, CreditCard, User } from "lucide-react"
import type { GiftCard } from "../../types/gift-card.types"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

interface GiftCardDetailViewProps {
  giftCardId: string
  onBack: () => void
}

export function GiftCardDetailView({ giftCardId, onBack }: GiftCardDetailViewProps) {
  const [giftCard, setGiftCard] = useState<GiftCard | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([])

  const fetchGiftCard = useCallback(async () => {
    setLoading(true)
    const result = await getGiftCardAction(giftCardId)
    if (result.success) {
      const data = result.data as any
      setGiftCard(data)
      
      setActivityEvents([
        { id: "1", type: "gift_card.issued", timestamp: new Date(data.createdAt), performedBy: "Admin" },
        ...(data.updatedAt !== data.createdAt ? [{ id: "2", type: "gift_card.updated", timestamp: new Date(data.updatedAt), performedBy: "Admin" }] : []),
      ])
    }
    setLoading(false)
  }, [giftCardId])

  useEffect(() => {
    fetchGiftCard()
  }, [fetchGiftCard])

  const handleDelete = async () => {
    await deactivateGiftCardAction(giftCardId)
    setDeleteOpen(false)
    onBack()
  }

  const handleDuplicate = async () => {
    await duplicateGiftCardAction(giftCardId)
    onBack()
  }

  const handleCopyCode = () => {
    if (giftCard) {
      navigator.clipboard.writeText(giftCard.code)
    }
  }

  if (loading || !giftCard) {
    return (
      <div className="flex items-center justify-center h-full bg-adu-background">
        <Loader2 className="w-5 h-5 animate-spin text-adu-text-secondary" />
      </div>
    )
  }

  const statusVariant = 
    (giftCard.status === "purchased" || giftCard.status === "partially_redeemed") ? "success" : 
    giftCard.status === "exhausted" ? "default" : 
    "error"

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
              {giftCard.assetArtworkUrl ? (
                <div className="aspect-[860/540] w-full relative bg-adu-surface rounded-[4%]/[6.5%] overflow-hidden shadow-subtle-2 border border-adu-border/50 group">
                  <img src={giftCard.assetArtworkUrl} alt="Gift Card" className="absolute inset-0 w-full h-full object-cover" />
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
                  <h3 className="text-lg font-medium">Gift Card Details</h3>
                </div>
                <div className="space-y-5 bg-adu-surface border border-adu-border rounded-[12px] p-6 shadow-subtle hover:shadow-md hover:border-adu-text-muted/30 transition-all">
                  <div>
                    <Label className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted mb-1 block">Card Code</Label>
                    <div className="flex items-center gap-2 bg-adu-background border border-adu-border rounded-md p-2 group w-fit">
                      <p className="text-adu-text text-base font-mono tracking-tight pl-2">{giftCard.code}</p>
                      <Button variant="ghost" size="icon" onClick={handleCopyCode} className="opacity-50 hover:opacity-100 transition-opacity h-10 w-10 rounded-full"> 
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted mb-1 block">Issued On</Label>
                      <p className="text-adu-text text-[15px] font-medium">{format(new Date(giftCard.createdAt), "MMM d, yyyy")}</p>
                    </div>
                    <div>
                      <Label className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted mb-1 block">Expires On</Label>
                      <p className="text-adu-text text-[15px] font-medium">
                        {giftCard.expiresAt ? format(new Date(giftCard.expiresAt), "MMM d, yyyy") : "No expiration"}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
              
              <motion.div 
                className="space-y-4"
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
              >
                <div className="flex items-center gap-2 text-adu-text">
                  <CreditCard className="w-5 h-5 text-adu-neon" />
                  <h3 className="text-lg font-medium">Value & Balance</h3>
                </div>
                <div className="space-y-5 bg-adu-surface border border-adu-border rounded-[12px] p-6 shadow-subtle hover:shadow-md hover:border-adu-text-muted/30 transition-all h-[calc(100%-44px)] flex flex-col justify-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-adu-success/10/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                  <div className="flex items-center justify-between border-b border-adu-border/50 pb-4">
                    <span className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted">Original Value</span>
                    <CurrencyDisplay amount={Number(giftCard.initialValue)} className="text-adu-text font-medium text-lg" />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted">Remaining Balance</span>
                    <CurrencyDisplay amount={Number(giftCard.remainingValue)} className="text-adu-success/70 font-medium text-xl tracking-tight tracking-tight [text-shadow:0_0_15px_var(--surface)]" />
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          
          {giftCard.purchaserId && (
            <motion.div 
              className="space-y-4 pt-4 border-t border-adu-border"
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
            >
              <div className="flex items-center gap-2 text-adu-text">
                <User className="w-5 h-5 text-adu-neon" />
                <h3 className="text-lg font-medium">Recipient Information</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-adu-surface border border-adu-border rounded-[12px] p-6 shadow-subtle hover:shadow-md hover:border-adu-text-muted/30 transition-all">
                  <Label className="text-[11px] uppercase tracking-tight font-medium text-adu-text-muted mb-3 block">To</Label>
                  <div className="flex justify-between items-center bg-adu-surface0/50 rounded-md p-3">
                    <span className="text-adu-text-secondary text-sm">Purchaser ID</span>
                    <span className="text-adu-text font-medium text-[15px] truncate max-w-[200px]">
                      {giftCard.purchaserId}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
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
        title={`Gift Card`}
        subtitle={giftCard.code}
        status={{ 
          label: giftCard.status, 
          variant: statusVariant 
        }}
        onBack={onBack}
        tabs={tabs}
        actions={{
          onEdit: () => { window.location.href = `/catalog/gift-cards/${giftCardId}/edit` }, 
          onDuplicate: handleDuplicate,
          onArchive: async () => {
            await deactivateGiftCardAction(giftCardId)
            fetchGiftCard()
          },
          onDelete: () => setDeleteOpen(true),
        }}
      />
      
      <DestructiveActionDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Cancel Gift Card"
        impact="Are you sure you want to cancel this gift card? Its remaining balance will be voided."
        onConfirm={handleDelete}
        actionLabel="Cancel Card"
      />
    </>
  )
}
