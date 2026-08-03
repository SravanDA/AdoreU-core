"use client"

import React from "react"
import { format } from "date-fns"
import { AssetCard } from "./asset-card"
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetDescription
} from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Download, Share, QrCode } from "lucide-react"

interface AssetDetailSheetProps {
  asset: any
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AssetDetailSheet({ asset, open, onOpenChange }: AssetDetailSheetProps) {
  if (!asset) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col w-full sm:max-w-[480px] p-0 border-l border-adu-border bg-adu-background">
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          
          <div className="px-8 pt-10 pb-12">
            <SheetHeader className="mb-10 text-left">
              <SheetTitle className="text-3xl font-bold tracking-tight text-adu-text">Asset Details</SheetTitle>
              <SheetDescription className="text-adu-text-secondary text-[15px] font-medium mt-1">
                Reference: {asset.reference}
              </SheetDescription>
            </SheetHeader>

            {/* Large Card Preview */}
            <div className="mb-12 flex justify-center">
              <div className="w-full max-w-[360px] drop-shadow-[0_20px_40px_rgba(0,0,0,0.12)] transition-transform duration-500 hover:scale-[1.02]">
                <AssetCard
                  snapshot={asset.snapshot}
                  qrValue={`https://app.adoreu.com/assets/${asset.reference}`}
                />
              </div>
            </div>

            {/* Operational Info */}
            <div className="space-y-10">
              <div>
                <h3 className="text-[11px] font-semibold tracking-[0.08em] text-adu-text-secondary uppercase mb-4 pl-1">Status & Verification</h3>
                <div className="bg-adu-surface rounded-[24px] p-5 flex items-center justify-between border border-adu-border-subtle shadow-sm">
                  <div>
                    <p className="text-[15px] font-semibold text-adu-text">Current Status</p>
                    <p className="text-[13px] text-adu-text-secondary mt-0.5">Last updated {format(new Date(asset.updatedAt), "MMM d, yyyy")}</p>
                  </div>
                  <StatusBadge 
                    status={asset.status === "active" ? "success" : "neutral"} 
                    label={asset.status} 
                  />
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold tracking-[0.08em] text-adu-text-secondary uppercase mb-4 pl-1">Asset Data</h3>
                <div className="space-y-5 px-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[15px] text-adu-text-secondary">Asset Type</span>
                    <span className="text-[15px] text-adu-text font-semibold capitalize">{asset.assetType.replace("_", " ")}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[15px] text-adu-text-secondary">Owner</span>
                    <span className="text-[15px] text-adu-text font-semibold">{asset.placeholders?.OWNER_NAME}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[15px] text-adu-text-secondary">Issued On</span>
                    <span className="text-[15px] text-adu-text font-semibold">{format(new Date(asset.createdAt), "MMM d, yyyy")}</span>
                  </div>
                  {asset.expiresAt && (
                    <div className="flex justify-between items-center">
                      <span className="text-[15px] text-adu-text-secondary">Expires On</span>
                      <span className="text-[15px] text-adu-text font-semibold">{format(new Date(asset.expiresAt), "MMM d, yyyy")}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="p-6 border-t border-adu-border-subtle bg-adu-surface/90 backdrop-blur-md">
          <div className="flex gap-3 mb-3">
            <Button variant="outline" className="flex-1 rounded-[16px] h-[52px] border-adu-border hover:bg-adu-surface-hover text-adu-text font-semibold transition-all">
              <Download className="w-5 h-5 mr-2 text-adu-text-muted" />
              Save Image
            </Button>
            <Button variant="outline" className="flex-1 rounded-[16px] h-[52px] border-adu-border hover:bg-adu-surface-hover text-adu-text font-semibold transition-all">
              <Share className="w-5 h-5 mr-2 text-adu-text-muted" />
              Share Link
            </Button>
          </div>
          
          <Button variant="ghost" className="w-full rounded-[16px] h-[52px] text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover font-semibold transition-all">
            <QrCode className="w-5 h-5 mr-2" />
            Show Large QR Code
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
