"use client"

import { useState } from "react"
import { ShoppingCart, Search, Plus, X, Tag, Package, Sparkles } from "lucide-react"
import { PosCartItem } from "./pos-cart-item"
import { CheckoutFooter } from "@/components/ui/checkout-footer"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Input } from "@/components/ui/input"
import { SmartCartUpsell } from "./smart-cart-upsell"
import { cn } from "@/lib/utils"

interface PosRightPanelProps {
  cart: any[]
  onRemoveItem: (id: string) => void
  search: string
  setSearch: (s: string) => void
  services: any[]
  products: any[]
  viewState: string
  setViewState: (s: any) => void
  onAddItem: (item: any, type: "service" | "product") => void
  subtotal: number
  taxAmount: number
  grandTotal: number
  discountAmount: number
  onApplyDiscount: (type: "fixed" | "percentage", value: number, applyToService: boolean) => void
  onOpenDiscountModal: () => void
  onContinueToPayment: () => void
  onQuickAction: (action: string) => void
  onEditItemRequest: (id: string) => void
  isPaymentView?: boolean
  upsellRecommendations?: any[]
  onAddUpsell?: (rec: any) => void
  intelligence?: any
  staffMembers?: { id: string; fullName: string; avatarUrl?: string | null }[]
  onStaffChange?: (itemId: string, staffId: string, staffName: string) => void
}

export function PosRightPanel({
  cart,
  onRemoveItem,
  search,
  setSearch,
  services,
  products,
  viewState,
  setViewState,
  onAddItem,
  subtotal,
  taxAmount,
  grandTotal,
  discountAmount,
  onOpenDiscountModal,
  onContinueToPayment,
  onQuickAction,
  isPaymentView,
  upsellRecommendations,
  onAddUpsell,
  intelligence,
  staffMembers = [],
  onStaffChange
}: PosRightPanelProps) {
  
  const filteredServices = services?.filter(s => s.name.toLowerCase().includes(search.toLowerCase())) || []
  const filteredProducts = products?.filter(p => p.name.toLowerCase().includes(search.toLowerCase())) || []

  const [searchFocused, setSearchFocused] = useState(false)
  const showSummary = cart.length > 0 && !searchFocused && search.length === 0

  return (
    <div className="flex-1 flex flex-col h-full bg-adu-background relative w-full">
      
      {/* Catalog Column */}
      {!showSummary && (
      <div className="w-full flex flex-col h-full bg-adu-surface0">
        <div className="p-6 pb-2 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-muted" />
            <Input 
              placeholder="Search services or products..." 
              value={search}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-adu-background border-adu-border text-adu-text h-6 rounded-md focus-visible:ring-1 focus-visible:ring-adu-border"
            />
          </div>
          
          <div className="flex items-center gap-2 mt-4">
            <button 
              onClick={() => setViewState("services")}
              className={`px-3 py-1.5 rounded-full text-[13px] font-medium transition-colors ${viewState === 'services' ? 'bg-adu-text text-adu-background' : 'bg-transparent text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover border border-adu-border/50'}`}
            >
              Services
            </button>
            <button 
              onClick={() => setViewState("products")}
              className={`px-3 py-1.5 rounded-full text-[13px] font-medium transition-colors ${viewState === 'products' ? 'bg-adu-text text-adu-background' : 'bg-transparent text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover border border-adu-border/50'}`}
            >
              Products
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 hide-scrollbar">
          <div className="space-y-1">
            {(viewState === "services" ? filteredServices : filteredProducts).map((item) => {
              const typeColor = viewState === "services" ? "bg-blue-500" : "bg-emerald-500";
              return (
                <button 
                  key={item.id}
                  data-testid="pos-catalog-item"
                  onClick={() => {
                    onAddItem(item, viewState === "services" ? "service" : "product")
                    setSearchFocused(false)
                    setSearch("")
                  }}
                  className="w-full flex items-center justify-between py-2.5 px-3 rounded-lg bg-transparent hover:bg-adu-surface/30 transition-colors group text-left gap-3.5"
                >
                  <div className={cn("w-[3px] h-[36px] rounded-full shrink-0", typeColor)} />
                  <div className="flex flex-col flex-1">
                    <span className="text-[16px] font-medium text-adu-text leading-snug mb-0.5">{item.name}</span>
                    {item.durationMinutes && (
                      <span className="text-[14px] text-adu-text-muted">{item.durationMinutes} min</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0 relative pr-1">
                    <span className="text-[16px] font-medium text-adu-text tabular-nums"><CurrencyDisplay amount={item.price} /></span>
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-[120%] transition-all duration-200">
                      <div className="w-7 h-7 flex items-center justify-center rounded-full text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover transition-colors">
                        <Plus className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
            
            {(viewState === "services" ? filteredServices : filteredProducts).length === 0 && (
              <div className="text-center py-10">
                <span className="text-adu-text-muted text-[13px]">No {viewState} found.</span>
              </div>
            )}
          </div>
        </div>
      </div>
      )}

      {/* Cart Column */}
      {showSummary && (
      <div className="flex-1 flex flex-col h-full relative w-full">
        <div className="p-6 border-b border-adu-border/20 shrink-0">
          <h2 className="text-body1 font-medium tracking-tight text-adu-text flex items-center gap-2">
            Current Cart
            <span className="px-2 py-0.5 rounded-full bg-adu-surface-hover text-adu-text-muted text-[11px] font-medium border border-adu-border">
              {cart.length}
            </span>
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 pb-48 hide-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="relative w-5 h-5 mb-4">
                <ShoppingCart className="w-full h-full text-adu-text-muted opacity-80" />
              </div>
              <h3 className="text-body1 font-medium text-adu-text mb-1">Your cart is empty</h3>
              <p className="text-[13px] text-adu-text-muted max-w-[240px]">
                Select services or products from the catalog to build the cart.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item, idx) => (
                <PosCartItem 
                  key={`${item.id}-${idx}`}
                  id={item.id}
                  name={item.name}
                  price={item.price * item.quantity}
                  quantity={item.quantity}
                  duration={item.type === "service" && item.durationMinutes ? `${Math.floor(item.durationMinutes / 60)}h ${item.durationMinutes % 60}min`.replace("0h ", "").replace(" 0min", "") : undefined}
                  staffId={item.staffId}
                  staffName={item.staffName}
                  type={item.type}
                  index={idx}
                  staffMembers={staffMembers}
                  onRemove={() => onRemoveItem(item.id)}
                  onStaffChange={onStaffChange ? (staffId, staffName) => onStaffChange(item.id, staffId, staffName) : undefined}
                />
              ))}
            </div>
          )}
          {cart.length > 0 && (
            <button 
              onClick={() => setSearchFocused(true)} 
              className="mt-5 flex items-center gap-2 h-6 px-5 rounded-full border border-adu-border text-[13px] font-medium text-adu-text hover:bg-adu-surface-hover transition-colors w-fit mx-auto lg:mx-0"
            >
              <Plus className="w-4 h-4" /> Add item
            </button>
          )}
        </div>

        {upsellRecommendations && upsellRecommendations.length > 0 && onAddUpsell && (
          <div className="mx-6 mb-4 mt-auto border border-adu-border bg-adu-surface rounded-[8px] p-3 flex items-center justify-between shadow-sm z-10">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-adu-neon" />
              <span className="text-[13px] font-medium text-adu-text">{upsellRecommendations[0].name}</span>
            </div>
            <button 
              onClick={() => onAddUpsell(upsellRecommendations[0])}
              className="px-3 py-1 rounded-md bg-adu-background border border-adu-border text-[12px] font-medium text-adu-text hover:bg-adu-surface-hover transition-colors"
            >
              Add +<CurrencyDisplay amount={upsellRecommendations[0].price} />
            </button>
          </div>
        )}

        <CheckoutFooter 
          subtotal={subtotal}
          taxAmount={taxAmount}
          discountAmount={discountAmount}
          primaryActionLabel="Checkout"
          onPrimaryAction={() => {
            console.log('pos-right-panel: Primary Checkout Action Clicked!');
            onContinueToPayment();
          }}
          primaryActionDisabled={cart.length === 0}
          quickActionItems={[
            {
              label: "Add cart discount",
              icon: Tag,
              onClick: onOpenDiscountModal
            },
            {
              label: "Add sale note",
              onClick: () => onQuickAction("note")
            },
            {
              label: "Add service charge",
              onClick: () => onQuickAction("charge")
            },
            {
              label: "Save as draft",
              separator: true,
              onClick: () => onQuickAction("draft")
            },
            {
              label: "Cancel sale",
              variant: "destructive",
              onClick: () => onQuickAction("cancel")
            }
          ]}
        />
      </div>
      )}
    </div>
  )
}
