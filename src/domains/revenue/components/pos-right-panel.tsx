"use client"

import { ShoppingCart, UserPlus, X, ChevronRight } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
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
    <div className="flex-1 flex flex-col h-full bg-transparent relative border-l border-white/10">
      {/* Top: Selected Client Block */}
      <div className="p-6 pb-4 shrink-0 z-10 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div className="flex flex-col flex-1 text-left">
            {selectedCustomer ? (
              <div className="flex items-center gap-3">
                {selectedCustomer.avatarUrl ? (
                  <Avatar className="w-10 h-10 border border-white/10 shrink-0">
                    <AvatarImage src={selectedCustomer.avatarUrl} />
                    <AvatarFallback className="bg-white/10 text-xs text-white">
                      {selectedCustomer.fullName?.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <span className="text-white text-xs font-medium">
                      {selectedCustomer.fullName?.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="flex flex-col flex-1 text-left min-w-0">
                  <span className="text-body1 font-medium text-white mb-0.5 truncate">{selectedCustomer.fullName}</span>
                  <span className="text-caption text-white/50 truncate">{selectedCustomer.phone || selectedCustomer.email || "Walk-in"}</span>
                </div>
              </div>
            ) : (
              <>
                <span className="text-body1 font-medium text-white mb-0.5">Walk-in</span>
                <span className="text-caption text-white/50">No client selected</span>
              </>
            )}
          </div>
          
          <Button 
            onClick={onRemoveCustomer}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/[0.04] hover:bg-white/[0.1] /70 transition-colors shrink-0 ml-4" > <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Middle: Cart Area */}
      <div className="flex-1 overflow-y-auto px-6 py-2 pb-48 hide-scrollbar">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="relative w-16 h-16 mb-6">
              <ShoppingCart className="w-full h-full text-white/40 opacity-80" />
              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent blur-xl" />
            </div>
            <h3 className="text-[17px] font-medium text-white mb-2">Your cart is empty</h3>
            <p className="text-body text-white/40 max-w-[280px]">
              Tap an item to add to cart or add an existing client for smart recommendations.
            </p>
          </div>
        ) : (
          <motion.div layout className="space-y-3">
            <AnimatePresence>
            {cart.map((item, idx) => (
              <motion.div
                key={`${item.id}-${idx}`}
                layout
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -10 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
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
              </motion.div>
            ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Bottom: Totals & Checkout (Pinned) */}
      <div className="absolute bottom-0 left-0 right-0 p-6 pt-0 bg-gradient-to-t from-black via-black/95 to-transparent pointer-events-none z-20">
        <div className="pointer-events-auto bg-[#0a0a0a]/90 backdrop-blur-2xl border border-white/10 rounded-[28px] p-6 shadow-[0_20px_40px_rgba(0,0,0,0.8)] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.02] to-transparent pointer-events-none" />
          
          <div className="space-y-4 mb-6 relative z-10">
            <div className="flex justify-between items-center text-caption text-white/50">
              <span className="font-light tracking-wide">Subtotal</span>
              <span className="font-medium text-white/80"><CurrencyDisplay amount={subtotal} /></span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between items-center text-caption">
                <span className="font-light tracking-wide text-white/50">Discount</span>
                <span className="font-medium text-white">-<CurrencyDisplay amount={discountAmount} /></span>
              </div>
            )}
            <div className="flex justify-between items-center text-caption text-white/50">
              <span className="font-light tracking-wide">Tax</span>
              <span className="font-medium text-white/80"><CurrencyDisplay amount={taxAmount} /></span>
            </div>
            
            <div className="flex justify-between items-end pt-5 mt-5 border-t border-white/10 text-white">
              <span className="text-caption2 font-medium uppercase tracking-widest text-white/60 mb-1">Amount Due</span>
              <span className="text-h4 font-light tracking-tighter tabular-nums leading-none"><CurrencyDisplay amount={grandTotal} /></span>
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
            
            <Button 
              onClick={() => {
                if (isPaymentView) {
                  onQuickAction("draft") 
                } else {
                  onContinueToPayment()
                }
              }}
              disabled={cart.length === 0 || (!selectedCustomer && !isWalkIn)}
              className="flex-1 h-14 bg-white hover:bg-gray-200 text-black font-bold tracking-widest text-caption2 uppercase rounded-[20px] transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed border-none shadow-sm"
            >
              {isPaymentView ? "Save unpaid" : "Collect Payment"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
