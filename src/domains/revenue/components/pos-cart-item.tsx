"use client"

import { cn } from "@/lib/utils"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Trash2, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface PosCartItemProps {
  id: string
  name: string
  price: number
  duration?: string
  staffName?: string
  quantity?: number
  type: "service" | "product" | "package" | "membership" | "gift-card"
  index?: number
  onRemove?: () => void
  onEdit?: () => void
  onClick?: () => void
}

export function PosCartItem({ id, name, price, duration, staffName, quantity = 1, type, index = 0, onRemove, onEdit, onClick }: PosCartItemProps) {
  const color = "bg-adu-surface0";

  return (
    <div 
      className="relative flex items-center justify-between py-4 group cursor-pointer hover:bg-foreground/5 px-2 -mx-2 rounded-xl transition-colors text-left"
      onClick={onClick}
    >
      <div className="flex items-start gap-4 flex-1 pr-4">
        <div className="flex flex-col mt-0.5">
          <span className="text-[15px] font-medium text-foreground tracking-wide">{name} {quantity > 1 ? <span className="text-gray-400 text-[13px] ml-1">x{quantity}</span> : ""}</span>
          {(duration || staffName) && (
            <span className="text-[11px] text-gray-500 font-medium tracking-wider uppercase mt-1">
              {duration}{duration && staffName ? " • " : ""}{staffName}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[15px] font-medium text-foreground group-hover:opacity-0 transition-opacity">
          <CurrencyDisplay amount={price} />
        </span>
        <div className="absolute right-5 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <Button 
              onClick={(e) => {
                e.stopPropagation()
                onEdit()
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </Button>
          )}
          {onRemove && (
            <Button 
              onClick={(e) => {
                e.stopPropagation()
                onRemove()
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center text-adu-text-secondary hover:text-red-400 hover:bg-red-400/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
