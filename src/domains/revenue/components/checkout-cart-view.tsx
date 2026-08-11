"use client"

import { useState, useMemo } from "react"
import { Search, Scissors, Package, Gift, Ticket, Plus, ChevronLeft, Sparkles } from "lucide-react"
import { Input } from "@/components/ui/input"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { cn } from "@/lib/utils"

export type CartItemType = "service" | "product" | "package" | "membership" | "gift_card"

interface Props {
  search: string
  setSearch: (val: string) => void
  services: any[]
  products: any[]
  packages?: any[]
  memberships?: any[]
  giftCards?: any[]
  onAddItem: (item: any, type: CartItemType) => void
}

export function CheckoutCartView({
  search,
  setSearch,
  services = [],
  products = [],
  packages = [],
  memberships = [],
  giftCards = [],
  onAddItem
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all")

  const categories = [
    { id: 'services', label: 'Services', icon: Scissors, count: services.length },
    { id: 'products', label: 'Products', icon: Package, count: products.length },
    { id: 'packages', label: 'Packages', icon: Ticket, count: packages.length },
    { id: 'memberships', label: 'Memberships', icon: Sparkles, count: memberships.length },
    { id: 'gift_cards', label: 'Gift cards', icon: Gift, count: giftCards.length },
  ]

  // Consolidate all items with their respective type
  const allItems = useMemo(() => [
    ...services.map(s => ({ ...s, type: 'service' as const })),
    ...products.map(p => ({ ...p, type: 'product' as const })),
    ...packages.map(pkg => ({ ...pkg, type: 'package' as const })),
    ...memberships.map(m => ({ ...m, type: 'membership' as const })),
    ...giftCards.map(g => ({ ...g, type: 'gift_card' as const })),
  ], [services, products, packages, memberships, giftCards])

  // Filter items based on active category & search query
  const filteredItems = useMemo(() => {
    let items = allItems

    if (selectedCategory !== "all") {
      items = items.filter(item => {
        if (selectedCategory === "services") return item.type === "service"
        if (selectedCategory === "products") return item.type === "product"
        if (selectedCategory === "packages") return item.type === "package"
        if (selectedCategory === "memberships") return item.type === "membership"
        if (selectedCategory === "gift_cards") return item.type === "gift_card"
        return true
      })
    }

    if (search.trim()) {
      const q = search.toLowerCase()
      items = items.filter(item => 
        item.name?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.sku?.toLowerCase().includes(q)
      )
    }

    return items
  }, [allItems, selectedCategory, search])

  // Top quick sale items for the "all" default view
  const quickSaleItems = useMemo(() => [
    ...services.slice(0, 4).map(s => ({ ...s, type: 'service' as const })),
    ...products.slice(0, 3).map(p => ({ ...p, type: 'product' as const }))
  ], [services, products])

  const getItemColor = (type: string) => {
    switch (type) {
      case "service": return "bg-cyan-400"
      case "product": return "bg-emerald-400"
      case "package": return "bg-amber-400"
      case "membership": return "bg-purple-400"
      case "gift_card": return "bg-rose-400"
      default: return "bg-cyan-400"
    }
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-background p-8 overflow-y-auto hide-scrollbar">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-[13px] text-muted-foreground mb-6">
        <span className="text-white font-medium">Cart</span>
        <span>&gt;</span>
        <span>Tip</span>
        <span>&gt;</span>
        <span>Payment</span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[28px] font-medium text-white tracking-tight">
          Add to cart
        </h1>
        {selectedCategory !== "all" && (
          <button
            onClick={() => setSelectedCategory("all")}
            className="flex items-center gap-1 text-[13px] text-muted-foreground hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>All Categories</span>
          </button>
        )}
      </div>

      {/* Search Input */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search services, products, packages..."
          className="w-full h-11 pl-10 bg-adu-surface border-border text-white placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:border-adu-accent rounded-[10px] text-[14px]"
        />
        {search && (
          <button 
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-white px-2 py-0.5 rounded bg-adu-surface-hover"
          >
            Clear
          </button>
        )}
      </div>

      {/* Categories Grid (Shown when not searching and on 'all' view) */}
      {!search && selectedCategory === "all" && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-8">
          {categories.map((cat) => {
            const Icon = cat.icon
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className="flex flex-col items-start justify-between p-4 rounded-[12px] border border-border bg-adu-surface hover:bg-adu-surface-hover hover:border-white/20 transition-all gap-2 h-[95px] text-left group"
              >
                <div className="flex items-center justify-between w-full">
                  <Icon className="w-5 h-5 text-muted-foreground group-hover:text-white transition-colors" />
                  {cat.count > 0 && (
                    <span className="text-[11px] text-muted-foreground font-medium bg-adu-surface-hover px-1.5 py-0.5 rounded">
                      {cat.count}
                    </span>
                  )}
                </div>
                <span className="text-[13px] font-medium text-white group-hover:text-white transition-colors">
                  {cat.label}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Filter Tabs / Pills when in category view or searching */}
      {(selectedCategory !== "all" || search) && (
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-4 hide-scrollbar">
          <button
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors shrink-0",
              selectedCategory === "all" 
                ? "bg-white text-black font-semibold" 
                : "bg-adu-surface text-muted-foreground hover:text-white border border-border"
            )}
          >
            All Items
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors shrink-0 flex items-center gap-1.5",
                selectedCategory === cat.id 
                  ? "bg-white text-black font-semibold" 
                  : "bg-adu-surface text-muted-foreground hover:text-white border border-border"
              )}
            >
              <span>{cat.label}</span>
              {cat.count > 0 && (
                <span className={cn(
                  "text-[11px] px-1.5 py-0.2 rounded-full",
                  selectedCategory === cat.id ? "bg-black/10 text-black" : "bg-white/10 text-muted-foreground"
                )}>
                  {cat.count}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Items Section */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px] font-medium text-white">
          {search ? `Search results (${filteredItems.length})` : selectedCategory === "all" ? "Quick sale items" : categories.find(c => c.id === selectedCategory)?.label || "Items"}
        </h2>
        {selectedCategory === "all" && !search && (
          <span className="text-[12px] text-muted-foreground">
            Frequently sold
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1 pb-8">
        {(selectedCategory === "all" && !search ? quickSaleItems : filteredItems).map((item, idx) => {
          const typeColor = getItemColor(item.type)
          return (
            <button
              key={`${item.id}-${idx}`}
              data-testid="pos-catalog-item"
              onClick={() => onAddItem(item, item.type)}
              className="w-full flex items-stretch gap-4 py-3 px-3 rounded-lg bg-transparent hover:bg-adu-surface/40 transition-colors group text-left relative"
            >
              {/* Category Accent Line */}
              <div className={cn("w-[3px] rounded-full shrink-0", typeColor)} />

              <div className="flex flex-col flex-1 gap-1 min-w-0">
                <div className="flex justify-between items-start gap-4">
                  <span className="text-[15px] font-medium text-white leading-tight truncate">
                    {item.name}
                  </span>
                  <span className="text-[15px] text-white font-medium tabular-nums shrink-0">
                    <CurrencyDisplay amount={item.price} />
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                  {item.durationMinutes && (
                    <span>{item.durationMinutes} min</span>
                  )}
                  {item.durationMinutes && item.type && (
                    <span className="opacity-40">•</span>
                  )}
                  <span className="capitalize">{item.type.replace('_', ' ')}</span>
                  {item.sku && (
                    <>
                      <span className="opacity-40">•</span>
                      <span className="font-mono text-[11px]">{item.sku}</span>
                    </>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-center pl-2">
                <div className="w-8 h-8 flex items-center justify-center rounded-full bg-adu-surface border border-border text-muted-foreground group-hover:text-white group-hover:bg-primary group-hover:border-primary transition-all">
                  <Plus className="w-4 h-4" />
                </div>
              </div>
            </button>
          )
        })}

        {(selectedCategory !== "all" || search) && filteredItems.length === 0 && (
          <div className="py-12 text-center text-muted-foreground flex flex-col items-center gap-2">
            <p className="text-[14px]">No items found</p>
            <p className="text-[12px] text-muted-foreground/80">Try adjusting your search query or selecting a different category</p>
          </div>
        )}
      </div>
    </div>
  )
}
