"use client"

import { ShoppingCart, UserPlus, X, ChevronRight } from "lucide-react"

import { PosCartItem } from "./pos-cart-item"
import { PosQuickActionMenu } from "./pos-quick-action-menu"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"
import { PosClientSelector } from "./pos-client-selector"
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
  isPaymentView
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
                <Avatar className="w-10 h-10 shrink-0">
                  <AvatarImage src={selectedCustomer.avatarUrl} />
                  <AvatarFallback className="bg-[#1a1a1a] text-xs text-white">
                    {selectedCustomer.fullName?.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center shrink-0">
                  <span className="text-white text-xs font-medium tracking-wider">
                    {selectedCustomer.fullName?.substring(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="flex flex-col flex-1 text-left min-w-0 pt-1">
                <span className="text-body1 font-medium text-white mb-0.5 truncate">{selectedCustomer.fullName}</span>
                <span className="text-[13px] text-gray-400 truncate">{selectedCustomer.phone || selectedCustomer.email || "Walk-in"}</span>
              </div>
            </div>
          ) : (
            <div className="pt-1">
              <span className="text-body1 font-medium text-white mb-0.5">Walk-in</span>
              <span className="text-[13px] text-gray-400 block">No client selected</span>
            </div>
          )}
        </div>
        
        <button 
          onClick={onRemoveCustomer}
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center hover:bg-gray-200 transition-colors shrink-0 ml-4 shadow-sm"
        >
          <X className="w-5 h-5 text-black" />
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
                  duration={item.type === "service" ? "1h 30min" : undefined} // Mocking duration for UI match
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
        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <div className="space-y-4 mb-6 relative z-10">
            <div className="flex justify-between items-center text-[14px] text-gray-400">
              <span className="font-light">Subtotal</span>
              <span className="font-medium text-white"><CurrencyDisplay amount={subtotal} /></span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between items-center text-[14px]">
                <span className="font-light text-gray-400">Discount</span>
                <span className="font-medium text-white">-<CurrencyDisplay amount={discountAmount} /></span>
              </div>
            )}
            <div className="flex justify-between items-center text-[14px] text-gray-400">
              <span className="font-light">Tax</span>
              <span className="font-medium text-white"><CurrencyDisplay amount={taxAmount} /></span>
            </div>
            
            <div className="flex justify-between items-end pt-5 mt-5 border-t border-white/10 text-white">
              <span className="text-[12px] font-medium uppercase tracking-[0.1em] text-gray-400 mb-1.5">Amount Due</span>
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
              onClick={() => {
                if (isPaymentView) {
                  onQuickAction("draft") 
                } else {
                  onContinueToPayment()
                }
              }}
              disabled={cart.length === 0 || (!selectedCustomer && !isWalkIn)}
              className="flex-1 h-14 bg-white hover:bg-gray-200 text-black font-semibold tracking-wide text-[14px] rounded-2xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed border-none shadow-sm flex items-center justify-center"
            >
              {isPaymentView ? "SAVE UNPAID" : "COLLECT PAYMENT"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
