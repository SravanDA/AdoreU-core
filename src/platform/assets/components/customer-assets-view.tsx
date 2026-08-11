"use client"

import React, { useState } from "react"
import { Search } from "lucide-react"
import { AssetCard } from "./asset-card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AssetDetailSheet } from "./asset-detail-sheet"

export function CustomerAssetsView({ assets = [] }: { assets: any[] }) {
  const [activeTab, setActiveTab] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedAsset, setSelectedAsset] = useState<any | null>(null)

  const filteredAssets = assets.filter((asset) => {
    const matchesTab = activeTab === "all" || asset.assetType === activeTab
    const matchesSearch =
      asset.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.placeholders?.TITLE?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.placeholders?.SUBTITLE?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesTab && matchesSearch
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
          <TabsList className="bg-adu-tint/[0.06]">
            <TabsTrigger value="all">All Assets</TabsTrigger>
            <TabsTrigger value="membership">Memberships</TabsTrigger>
            <TabsTrigger value="package">Packages</TabsTrigger>
            <TabsTrigger value="prepaid_wallet">Wallets</TabsTrigger>
            <TabsTrigger value="gift_voucher">Vouchers</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-muted" />
          <Input
            placeholder="Search assets..."
            className="pl-9 bg-adu-tint/[0.06] border-transparent focus-visible:ring-1"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredAssets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssets.map((asset) => (
            <div 
              key={asset.id} 
              className="group cursor-pointer transition-transform hover:scale-[1.02]"
              onClick={() => setSelectedAsset(asset)}
            >
              <AssetCard
                snapshot={asset.snapshot}
                qrValue={`https://app.adoreu.com/assets/${asset.reference}`}
              />
              <div className="mt-3 flex items-center justify-between px-1">
                <p className="text-sm font-medium text-adu-foreground truncate">
                  {asset.placeholders?.SUBTITLE || asset.placeholders?.TITLE}
                </p>
                <p className="text-xs text-adu-muted uppercase tracking-tight">
                  {asset.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center border rounded-xl border-dashed border-adu-border/60">
          <p className="text-adu-foreground font-medium">No Active Memberships or Packages</p>
          <p className="text-adu-muted text-sm mt-1">
            {searchQuery ? "Try adjusting your search filters." : "This guest has not enrolled in a membership or purchased a service package yet."}
          </p>
        </div>
      )}

      {selectedAsset && (
        <AssetDetailSheet 
          asset={selectedAsset} 
          open={!!selectedAsset} 
          onOpenChange={(val) => !val && setSelectedAsset(null)} 
        />
      )}
    </div>
  )
}
