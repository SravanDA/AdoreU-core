"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, MoreVertical, AlertCircle, Loader2 } from "lucide-react"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { LucideIcon } from "lucide-react"

export interface QuickActionItem {
  label: string
  icon?: LucideIcon
  onClick: () => void
  variant?: "default" | "destructive"
  separator?: boolean
}

interface CheckoutFooterProps {
  subtotal: number
  taxAmount?: number
  discountAmount?: number
  depositAmount?: number
  
  primaryActionLabel: string
  onPrimaryAction: () => void
  primaryActionDisabled?: boolean
  primaryActionLoading?: boolean
  
  secondaryActionLabel?: string
  onSecondaryAction?: () => void
  secondaryActionDisabled?: boolean
  
  quickActionItems?: QuickActionItem[]
  disabledMessage?: string
}

export function CheckoutFooter({
  subtotal,
  taxAmount = 0,
  discountAmount = 0,
  depositAmount = 0,
  primaryActionLabel,
  onPrimaryAction,
  primaryActionDisabled,
  primaryActionLoading,
  secondaryActionLabel,
  onSecondaryAction,
  secondaryActionDisabled,
  quickActionItems = [],
  disabledMessage
}: CheckoutFooterProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const total = subtotal - discountAmount + taxAmount

  return (
    <div className="mt-auto bg-adu-background flex flex-col relative z-20">
      
      {/* Warning Message */}
      {disabledMessage && (
        <div className="mx-6 mb-3 flex items-center gap-2 text-[12px] text-adu-warning/70 bg-adu-warning/8 border border-adu-warning/20 rounded-md px-3 py-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {disabledMessage}
        </div>
      )}

      {/* Main Footer Container */}
      <div className="px-6 pb-6 pt-5 border-t border-adu-border/30 relative bg-adu-background">
        
        {/* Collapsible Breakdown (Fresha Style) */}
        {isExpanded && (
          <div className="space-y-3 pb-4 animate-in slide-in-from-bottom-2 fade-in duration-200">
            <div className="flex justify-between items-center text-[13px] text-adu-text-secondary">
              <span className="font-medium tracking-tight">Subtotal</span>
              <span className="font-medium text-adu-text"><CurrencyDisplay amount={subtotal} /></span>
            </div>
            
            {discountAmount > 0 && (
              <div className="flex justify-between items-center text-[13px]">
                <span className="font-medium tracking-tight text-adu-text-secondary">Discount</span>
                <span className="font-medium text-adu-neon">-<CurrencyDisplay amount={discountAmount} /></span>
              </div>
            )}
            
            <div className="flex justify-between items-center text-[13px] text-adu-text-secondary">
              <span className="font-medium tracking-tight">Tax</span>
              <span className="font-medium text-adu-text"><CurrencyDisplay amount={taxAmount} /></span>
            </div>

            {depositAmount > 0 && (
              <div className="flex justify-between items-center text-[13px]">
                <span className="font-medium tracking-tight text-adu-warning flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Deposit Required
                </span>
                <span className="font-medium text-adu-warning"><CurrencyDisplay amount={depositAmount} /></span>
              </div>
            )}
          </div>
        )}

        {/* To Pay Row (Acts as Toggle) */}
        <button 
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setIsExpanded(!isExpanded);
          }}
          className={cn("w-full flex justify-between items-end mb-5 group transition-colors", isExpanded && "pt-4 border-t border-adu-border/30")}
        >
          <span className="text-[15px] font-medium text-white flex items-center gap-1.5">
            To pay
            {isExpanded ? <ChevronDown className="w-4 h-4 text-adu-text-muted group-hover:text-white transition-colors" /> : <ChevronUp className="w-4 h-4 text-adu-text-muted group-hover:text-white transition-colors" />}
          </span>
          <span className="text-[24px] font-medium text-white tabular-nums leading-none">
            <CurrencyDisplay amount={total} />
          </span>
        </button>
        
        {/* Actions Row */}
        <div className="flex items-center gap-3">
          
          {/* Quick Actions Dot Menu */}
          {quickActionItems.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger render={
                <button className="w-12 h-12 shrink-0 flex items-center justify-center rounded-full bg-adu-surface border border-adu-border text-adu-text hover:bg-adu-surface-hover hover:text-white transition-colors focus:outline-none">
                  <MoreVertical className="w-5 h-5" />
                </button>
              } />
              <DropdownMenuContent align="start" className="w-56 bg-adu-surface border-adu-border p-1.5 shadow-xl">
                <div className="text-[11px] font-medium text-adu-text-muted px-2 py-1.5 uppercase tracking-tight select-none">
                  Quick actions
                </div>
                {quickActionItems.map((item, idx) => (
                  <div key={idx}>
                    {item.separator && <div className="h-[1px] bg-adu-border/50 my-1" />}
                    <DropdownMenuItem 
                      onClick={item.onClick}
                      className={cn(
                        "flex items-center gap-2.5 px-2 py-2 text-[13px] cursor-pointer rounded-[8px]",
                        item.variant === "destructive" 
                          ? "text-red-400 hover:text-red-300 hover:bg-red-500/10 focus:text-red-300 focus:bg-red-500/10" 
                          : "text-adu-text hover:text-white hover:bg-adu-surface-hover focus:text-white focus:bg-adu-surface-hover"
                      )}
                    >
                      {item.icon && <item.icon className="w-4 h-4" />}
                      <span>{item.label}</span>
                    </DropdownMenuItem>
                  </div>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Secondary Action (e.g. Checkout in Appointment) */}
          {secondaryActionLabel && onSecondaryAction && (
            <button 
              type="button"
              onClick={onSecondaryAction} 
              disabled={secondaryActionDisabled}
              className="flex-1 h-12 flex items-center justify-center rounded-full border border-adu-border text-[15px] font-medium text-white hover:bg-adu-surface transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {secondaryActionLabel}
            </button>
          )}

          {/* Primary Action (e.g. Save or POS Checkout) */}
          <button 
            type="button"
            onClick={onPrimaryAction} 
            disabled={primaryActionDisabled || primaryActionLoading}
            className="flex-1 h-12 flex items-center justify-center rounded-full bg-white text-black text-[15px] font-medium hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {primaryActionLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {primaryActionLabel}
          </button>

        </div>
      </div>
    </div>
  )
}
