"use client"

import { cn } from "@/lib/utils"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { X, Clock } from "lucide-react"
import { InlineStaffSelector } from "@/components/ui/inline-staff-resource-selector"

export interface PosCartItemProps {
  id: string
  name: string
  price: number
  duration?: string
  staffId?: string
  staffName?: string
  quantity?: number
  type: "service" | "product" | "package" | "membership" | "gift_card"
  index?: number
  staffMembers?: { id: string; fullName: string; avatarUrl?: string | null }[]
  onRemove?: () => void
  onEdit?: () => void
  onClick?: () => void
  onStaffChange?: (staffId: string, staffName: string) => void
}

export function PosCartItem({
  id,
  name,
  price,
  duration,
  staffId,
  staffName,
  quantity = 1,
  type,
  index = 0,
  staffMembers = [],
  onRemove,
  onEdit,
  onClick,
  onStaffChange,
}: PosCartItemProps) {
  const isService = type === "service"

  const typeColors = {
    service: "bg-blue-500",
    product: "bg-emerald-500",
    membership: "bg-pink-500",
    package: "bg-purple-500",
    gift_card: "bg-amber-500",
  }

  const accentColor = typeColors[type] || "bg-adu-border"

  return (
    <div 
      className="relative flex items-center justify-between p-3 pl-4 rounded-[12px] bg-transparent hover:bg-adu-surface/30 transition-colors group cursor-pointer"
      onClick={onClick}
    >
      {/* Category Accent Line */}
      <div className={cn("absolute left-0 top-3 bottom-3 w-[4px] rounded-r-full", accentColor)} />

      {/* Main Content */}
      <div className="flex flex-col flex-1 pr-3">
        <div className="text-[15px] font-medium text-adu-text leading-tight mb-1">
          {name}
          {quantity > 1 && (
            <span className="text-adu-text-muted text-[13px] ml-1.5 font-normal">×{quantity}</span>
          )}
        </div>
        
        <div className="flex items-center gap-1.5 text-[13px] text-adu-text-muted">
          {duration && (
            <>
              <span>{duration}</span>
              {(staffName || (isService && staffMembers.length > 0)) && (
                <span className="opacity-50 mx-0.5">•</span>
              )}
            </>
          )}

          {isService && staffMembers.length > 0 && onStaffChange ? (
            <div onClick={(e) => e.stopPropagation()}>
              <InlineStaffSelector
                staffMembers={staffMembers}
                selectedStaffId={staffId || null}
                onSelect={onStaffChange}
                required
                compact
              />
            </div>
          ) : staffName ? (
            <span className="uppercase tracking-tight text-[11px]">{staffName}</span>
          ) : null}
        </div>
      </div>

      {/* Price & Remove */}
      <div className="flex items-center gap-2 shrink-0 relative">
        <CurrencyDisplay amount={price} className="text-[15px] font-medium text-adu-text tabular-nums" />
        
        {onRemove && (
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-8 transition-all duration-200">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onRemove() }}
              className="w-7 h-7 flex items-center justify-center rounded-full text-adu-text-muted hover:text-destructive hover:bg-destructive/10 transition-colors"
              title="Remove"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
