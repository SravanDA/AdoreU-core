"use client"

import { useState, useEffect, useCallback } from "react"
import { format } from "date-fns"
import { CatalogDetailShell, type CatalogDetailTab } from "../shared/catalog-detail-shell"
import { ActivityTimeline, type ActivityEvent } from "../shared/activity-timeline"
import { AnalyticsSummaryCards } from "../shared/analytics-summary"
import { getGiftCardAction, deactivateGiftCardAction, duplicateGiftCardAction } from "../../actions/gift-card.actions"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { Label } from "@/components/ui/label"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Loader2, Copy } from "lucide-react"
import type { GiftCard } from "../../types/gift-card.types"
import { Button } from "@/components/ui/button"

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
        <Loader2 className="w-8 h-8 animate-spin text-adu-text-secondary" />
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
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-adu-text">Gift Card Details</h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">Card Code</Label>
                  <div className="flex items-center gap-2">
                    <p className="text-adu-text text-xl font-mono tracking-wider">{giftCard.code}</p>
                    <Button onClick={handleCopyCode} className="/40 transition-colors"> <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">Issued On</Label>
                  <p className="text-adu-text text-base">{format(new Date(giftCard.createdAt), "MMMM d, yyyy")}</p>
                </div>
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">Expires On</Label>
                  <p className="text-adu-text text-base">
                    {giftCard.expiresAt ? format(new Date(giftCard.expiresAt), "MMMM d, yyyy") : "No expiration"}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-adu-text">Value & Balance</h3>
              <div className="space-y-4 bg-adu-surface border border-adu-border rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Original Value</span>
                  <CurrencyDisplay amount={Number(giftCard.initialValue)} className="text-adu-text font-medium" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-adu-text-secondary">Remaining Balance</span>
                  <CurrencyDisplay amount={Number(giftCard.remainingValue)} className="text-emerald-400 font-medium text-xl" />
                </div>
              </div>
            </div>
          </div>
          
          {giftCard.purchaserId && (
            <div className="space-y-4 pt-4 border-t border-adu-border">
              <h3 className="text-lg font-medium text-adu-text">Recipient Information</h3>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <Label className="text-adu-text-secondary mb-1 block">To</Label>
                  <p className="text-adu-text text-base">
                  {giftCard.purchaserId && (
                    <div className="flex justify-between items-start pt-3 border-t border-adu-border">
                      <span className="text-adu-text-secondary">Purchaser ID</span>
                      <span className="text-adu-text text-right max-w-[200px]">
                        {giftCard.purchaserId}
                      </span>
                    </div>
                  )}</p>
                </div>
              </div>
            </div>
          )}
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
        title={`Gift Card`}
        subtitle={giftCard.code}
        status={{ 
          label: giftCard.status, 
          variant: statusVariant 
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
        title="Cancel Gift Card"
        impact="Are you sure you want to cancel this gift card? Its remaining balance will be voided."
        onConfirm={handleDelete}
        actionLabel="Cancel Card"
      />
    </>
  )
}
