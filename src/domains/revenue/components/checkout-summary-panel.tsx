"use client"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ShoppingCart, UserPlus, ChevronDown, Tag, FileText, Percent, MoreVertical, X, Plus, Minus } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { cn } from "@/lib/utils"

interface Props {
  customer: any | null
  cart: any[]
  subtotal: number
  taxAmount: number
  tipAmount: number
  discountAmount: number
  grandTotal: number
  payments: number
  step: "cart" | "tip" | "payment"
  onAction: () => void
  onRemoveCustomer?: () => void
  onOpenCustomerPicker?: () => void
  onRemoveItem?: (id: string, index: number) => void
  onUpdateQuantity?: (id: string, delta: number) => void
  onOpenDiscountModal?: () => void
}

export function CheckoutSummaryPanel({
  customer,
  cart,
  subtotal,
  taxAmount,
  tipAmount,
  discountAmount,
  grandTotal,
  payments,
  step,
  onAction,
  onRemoveCustomer,
  onOpenCustomerPicker,
  onRemoveItem,
  onUpdateQuantity,
  onOpenDiscountModal
}: Props) {
  const balanceDue = Math.max(0, grandTotal - payments)
  
  const getButtonText = () => {
    if (step === "cart") return "Continue to tip"
    if (step === "tip") return "Continue to payment"
    if (step === "payment") {
      if (payments === 0) return "Settle & complete"
      if (balanceDue > 0) return "Save part paid"
      return "Pay now"
    }
    return "Continue"
  }

  const getInitials = (name: string) => {
    if (!name) return "Q"
    return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()
  }

  return (
    <div className="w-[380px] shrink-0 bg-background flex flex-col h-full border-l border-border">
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto p-4 hide-scrollbar flex flex-col gap-5">
        
        {/* Customer Card */}
        <div className="bg-adu-surface rounded-[12px] p-4 flex flex-col gap-2.5 border border-border">
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-0.5">
              <span className="text-[15px] font-medium text-white">
                {customer ? customer.fullName : "Quick sale guest"}
              </span>
              <span className="text-[13px] text-muted-foreground truncate max-w-[200px]">
                {customer?.phone || customer?.email || "Walk-in client"}
              </span>
              {customer && customer.id !== "quick-sale" && (
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center gap-1 w-fit mt-1 rounded-[100px] hover:text-white transition-colors text-[12px] text-muted-foreground">
                    Actions
                    <ChevronDown className="w-3.5 h-3.5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-[180px] bg-adu-surface border-border rounded-[10px]">
                    {onRemoveCustomer && (
                      <DropdownMenuItem onClick={onRemoveCustomer} className="text-red-400 hover:text-red-400 hover:bg-red-400/10 cursor-pointer">
                        Switch to Quick Sale
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
            
            {!customer || customer.id === "quick-sale" ? (
              <button 
                onClick={onOpenCustomerPicker}
                className="w-9 h-9 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors flex items-center justify-center"
                title="Attach client"
              >
                <UserPlus className="w-4 h-4" />
              </button>
            ) : (
              <Avatar className="w-9 h-9 rounded-full bg-primary/20 border-none text-primary flex items-center justify-center overflow-hidden">
                {customer.avatarUrl ? (
                  <AvatarImage src={customer.avatarUrl} className="object-cover w-full h-full" />
                ) : (
                  <AvatarFallback className="text-[13px] font-semibold text-primary bg-transparent flex items-center justify-center w-full h-full">
                    {getInitials(customer.fullName)}
                  </AvatarFallback>
                )}
              </Avatar>
            )}
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-[13px] font-medium text-muted-foreground px-1">
            <span>Items ({cart.reduce((sum, i) => sum + i.quantity, 0)})</span>
            {onOpenDiscountModal && (
              <button 
                onClick={onOpenDiscountModal}
                className="text-primary hover:underline text-[12px] font-medium flex items-center gap-1"
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Add discount</span>
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center gap-3 px-6 bg-adu-surface/30 rounded-[12px] border border-dashed border-border">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-primary" />
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-[14px] font-medium text-white">Cart is empty</p>
                <p className="text-[12px] text-muted-foreground">
                  Tap any item from catalog to add
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {cart.map((item, index) => {
                const typeColor = item.type === "service" ? "bg-cyan-400" 
                  : item.type === "product" ? "bg-emerald-400"
                  : item.type === "package" ? "bg-amber-400"
                  : "bg-purple-400";

                return (
                  <div 
                    key={`${item.id}-${index}`}
                    className="flex items-center justify-between py-2.5 px-3 rounded-[10px] bg-adu-surface hover:bg-adu-surface-hover/80 transition-colors border border-border group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className={cn("w-[3px] h-8 rounded-full shrink-0", typeColor)} />

                      <div className="flex flex-col min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-medium text-white leading-tight truncate">
                            {item.name}
                          </span>
                          <span className="text-[14px] font-medium text-white tabular-nums shrink-0">
                            <CurrencyDisplay amount={item.price * item.quantity} />
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-[12px] text-muted-foreground mt-0.5">
                          {item.staffName && (
                            <span className="uppercase text-[11px] tracking-wider text-muted-foreground/90 font-medium truncate">
                              {item.staffName}
                            </span>
                          )}
                          {item.durationMinutes && (
                            <>
                              <span className="opacity-40">•</span>
                              <span>{item.durationMinutes}m</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quantity & Delete Controls */}
                    <div className="flex items-center gap-1.5 ml-3 shrink-0">
                      {onUpdateQuantity && (
                        <div className="flex items-center bg-background rounded-md border border-border">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            disabled={item.quantity <= 1}
                            className="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-white disabled:opacity-30"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[12px] font-semibold text-white px-1.5 min-w-[16px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-white"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {onRemoveItem && (
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id, index)}
                          className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors"
                          title="Remove"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Footer Totals & CTA */}
      <div className="shrink-0 flex flex-col p-5 border-t border-border bg-background gap-4">
        <div className="flex flex-col gap-2 text-[14px]">
          <div className="flex justify-between items-center text-muted-foreground">
            <span>Subtotal</span>
            <CurrencyDisplay amount={subtotal} />
          </div>
          
          {discountAmount > 0 && (
            <div className="flex justify-between items-center text-emerald-400">
              <span>Discount</span>
              <span>-<CurrencyDisplay amount={discountAmount} /></span>
            </div>
          )}

          {taxAmount > 0 && (
            <div className="flex justify-between items-center text-muted-foreground">
              <span>Tax (GST)</span>
              <CurrencyDisplay amount={taxAmount} />
            </div>
          )}

          {tipAmount > 0 && (
            <div className="flex justify-between items-center text-muted-foreground">
              <span>Tip</span>
              <CurrencyDisplay amount={tipAmount} />
            </div>
          )}

          {payments > 0 && (
            <div className="flex justify-between items-center text-muted-foreground">
              <span>Paid</span>
              <span>-<CurrencyDisplay amount={payments} /></span>
            </div>
          )}

          <div className="flex justify-between items-center pt-2 border-t border-border/80">
            <span className="text-[15px] font-semibold text-white">To pay</span>
            <span className="text-[18px] font-bold text-white tracking-tight">
              <CurrencyDisplay amount={Math.max(0, balanceDue)} />
            </span>
          </div>
        </div>

        <Button 
          onClick={onAction}
          disabled={cart.length === 0}
          className="w-full h-12 rounded-[12px] bg-white text-black hover:bg-gray-200 font-semibold text-[15px] transition-colors"
          size="lg"
        >
          {getButtonText()}
        </Button>
      </div>
    </div>
  )
}
