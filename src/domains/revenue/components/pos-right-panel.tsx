"use client"

import { ShoppingCart, UserPlus, X, ChevronRight } from "lucide-react"

import { PosCartItem } from "./pos-cart-item"
import { PosQuickActionMenu } from "./pos-quick-action-menu"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"
import { PosClientSelector } from "./pos-client-selector"
import { SmartCartUpsell } from "./smart-cart-upsell"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"

interface PosRightPanelProps {
  cart: any[]
  onRemoveItem: (id: string) => void
  selectedCustomer: any | null
  isWalkIn: boolean
  onRemoveCustomer: () => void
  onSelectCustomer: (customer: any) => void
  onWalkIn: () => void
  onAddNewClient: () => void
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
  intelligence?: any // Pass the full checkout intelligence payload
}

export function PosRightPanel({
  cart,
  onRemoveItem,
  selectedCustomer,
  isWalkIn,
  onRemoveCustomer,
  onSelectCustomer,
  onWalkIn,
  onAddNewClient,
  subtotal,
  taxAmount,
  grandTotal,
  discountAmount,
  onOpenDiscountModal,
  onContinueToPayment,
  onQuickAction,
  onEditItemRequest,
  isPaymentView,
  upsellRecommendations,
  onAddUpsell,
  intelligence
}: PosRightPanelProps) {
  if (!selectedCustomer && !isWalkIn) {
    return (
      <PosClientSelector 
        onSelectCustomer={onSelectCustomer} 
        onWalkIn={onWalkIn} 
        onAddNewClient={onAddNewClient} 
      />
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-transparent relative">
      {/* Top: Selected Client Block */}
      <div className="p-6 pb-4 shrink-0 z-10 flex items-start justify-between">
        <div className="flex flex-col flex-1 text-left">
          {selectedCustomer ? (
            <div className="flex items-center gap-4">
              {selectedCustomer.avatarUrl ? (
                <Avatar className="w-10 h-10 shrink-0 border border-adu-border">
                  <AvatarImage src={selectedCustomer.avatarUrl} />
                  <AvatarFallback className="bg-adu-surface0 text-xs text-adu-text">
                    {selectedCustomer.fullName?.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <div className="w-10 h-10 rounded-full bg-adu-surface0 border border-adu-border flex items-center justify-center shrink-0">
                  <span className="text-adu-text text-xs font-medium tracking-wider">
                    {selectedCustomer.fullName?.substring(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="flex flex-col flex-1 text-left min-w-0 pt-1">
                <span className="text-body1 font-medium text-adu-text mb-0.5 truncate">{selectedCustomer.fullName}</span>
                <span className="text-[13px] text-adu-text-muted truncate">{selectedCustomer.phone || selectedCustomer.email || "Walk-in"}</span>
              </div>
            </div>
          ) : (
            <div className="pt-1">
              <span className="text-body1 font-medium text-adu-text mb-0.5">Walk-in</span>
              <span className="text-[13px] text-adu-text-muted block">No client selected</span>
            </div>
          )}
        </div>
        
        <button 
          onClick={onRemoveCustomer}
          className="w-10 h-10 rounded-full bg-adu-neon text-white border-transparent flex items-center justify-center hover:opacity-90 transition-colors shrink-0 ml-4 "
        >
          <X className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Middle: Cart Area */}
      <div className="flex-1 overflow-y-auto px-6 py-2 pb-48 hide-scrollbar">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="relative w-16 h-16 mb-6">
              <ShoppingCart className="w-full h-full text-adu-text-muted opacity-80" />
              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent blur-xl" />
            </div>
            <h3 className="text-[17px] font-medium text-adu-text mb-2">Your cart is empty</h3>
            <p className="text-body text-adu-text-muted max-w-[280px]">
              Tap an item to add to cart or add an existing client for smart recommendations.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <>
            {cart.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
               
               
               
               
               
              >
                <PosCartItem 
                  id={item.id}
                  name={item.name}
                  price={item.price * item.quantity}
                  quantity={item.quantity}
                  duration={item.type === "service" && item.durationMinutes ? `${Math.floor(item.durationMinutes / 60)}h ${item.durationMinutes % 60}min`.replace("0h ", "").replace(" 0min", "") : undefined}
                  staffName={item.staffName}
                  type={item.type}
                  index={idx}
                  onRemove={() => onRemoveItem(item.id)}
                  onEdit={() => onEditItemRequest(item.id)}
                />
              </div>
            ))}
            </>
          </div>
        )}
      </div>

      {/* Bottom: Totals & Checkout (Pinned) */}
      <div className="absolute bottom-6 left-6 right-6 z-20">
        <div className="bg-adu-surface border border-adu-border rounded-xl p-6  relative overflow-hidden shrink-0 mt-auto">
          {upsellRecommendations && upsellRecommendations.length > 0 && onAddUpsell && (
            <div className="-mx-6 mb-4">
              <SmartCartUpsell 
                recommendation={upsellRecommendations[0]} 
                onAdd={onAddUpsell} 
              />
            </div>
          )}
          <div className="space-y-4 mb-6 relative z-10">
            <div className="flex justify-between items-center text-body2 text-adu-text-secondary">
              <span className="font-medium tracking-wide">Subtotal</span>
              <span className="font-medium text-adu-text"><CurrencyDisplay amount={subtotal} /></span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between items-center text-body2">
                <span className="font-medium tracking-wide text-adu-text-secondary">Discount</span>
                <span className="font-medium text-adu-neon">-<CurrencyDisplay amount={discountAmount} /></span>
              </div>
            )}
            
            <div className="group relative">
              <div className="flex justify-between items-center text-body2 text-adu-text-secondary cursor-help">
                <span className="font-medium tracking-wide border-b border-dashed border-adu-text-secondary/50">
                  {(() => {
                    const snap = intelligence?.pricingSessionSnapshot;
                    if (!snap || !snap.items) return "Tax";
                    const hasExclusive = snap.items.some((i: any) => !i.isTaxInclusive && i.taxAmount > 0);
                    const hasInclusive = snap.items.some((i: any) => i.isTaxInclusive && i.taxAmount > 0);
                    if (hasExclusive && !hasInclusive) return "Tax (Added)";
                    if (hasInclusive && !hasExclusive) return "Tax (Included)";
                    return "Tax (Mixed)";
                  })()}
                </span>
                <span className="font-medium text-adu-text"><CurrencyDisplay amount={taxAmount} /></span>
              </div>
              
              {/* Custom CSS-based Tooltip for Tax Breakdown */}
              {intelligence && intelligence.pricingSessionSnapshot && intelligence.pricingSessionSnapshot.items && taxAmount > 0 && (
                <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block w-48 bg-adu-surface border border-adu-border p-3 rounded-lg shadow-xl z-50">
                  <p className="text-xs font-semibold text-adu-text mb-2 border-b border-adu-border pb-1">Tax Breakdown</p>
                  <div className="space-y-1">
                    {(() => {
                      const items = intelligence.pricingSessionSnapshot.items;
                      const cgst = items.reduce((sum: number, i: any) => sum + (i.cgst || 0), 0);
                      const sgst = items.reduce((sum: number, i: any) => sum + (i.sgst || 0), 0);
                      const igst = items.reduce((sum: number, i: any) => sum + (i.igst || 0), 0);
                      const cess = items.reduce((sum: number, i: any) => sum + (i.cess || 0), 0);
                      
                      return (
                        <>
                          {cgst > 0 && <div className="flex justify-between text-xs text-adu-text-secondary"><span>CGST:</span><span><CurrencyDisplay amount={cgst} /></span></div>}
                          {sgst > 0 && <div className="flex justify-between text-xs text-adu-text-secondary"><span>SGST:</span><span><CurrencyDisplay amount={sgst} /></span></div>}
                          {igst > 0 && <div className="flex justify-between text-xs text-adu-text-secondary"><span>IGST:</span><span><CurrencyDisplay amount={igst} /></span></div>}
                          {cess > 0 && <div className="flex justify-between text-xs text-adu-text-secondary"><span>CESS:</span><span><CurrencyDisplay amount={cess} /></span></div>}
                        </>
                      )
                    })()}
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-between items-end pt-5 mt-5 border-t border-adu-border text-adu-text">
              <span className="text-caption font-semibold uppercase tracking-wider text-adu-text-secondary mb-1">Amount Due</span>
              <span className="text-[32px] font-bold tracking-tight tabular-nums leading-none"><CurrencyDisplay amount={grandTotal} /></span>
            </div>
          </div>

          <div className="flex items-center gap-3 relative z-10">
            <PosQuickActionMenu 
              onAddTip={() => onQuickAction("tip")}
              onAddCartDiscount={onOpenDiscountModal}
              onAddSaleNote={() => onQuickAction("note")}
              onAddServiceCharge={() => onQuickAction("charge")}
              onSaveAsDraft={() => onQuickAction("draft")}
              onCancelSale={() => onQuickAction("cancel")}
            />
            
            <button 
              type="button"
              onClick={() => {
                if (isPaymentView) {
                  onQuickAction("draft") 
                } else {
                  onContinueToPayment()
                }
              }}
              disabled={cart.length === 0 || (!selectedCustomer && !isWalkIn)}
              className="flex-1 h-14 bg-adu-neon hover:opacity-90 text-white font-semibold tracking-wide text-subtitle2 rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
            >
              {isPaymentView ? "Save Unpaid" : "Collect Payment"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
