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
  const color = "bg-white/20";

  return (
    <div 
      className="relative flex items-center justify-between py-4 group cursor-pointer border-b border-white/[0.08] hover:border-white/30 transition-colors text-left"
      onClick={onClick}
    >
      <div className="flex items-start gap-4 flex-1 pr-4">
        <div className="flex flex-col mt-0.5">
          <span className="text-subheading font-medium text-white tracking-wide">{name} {quantity > 1 ? <span className="text-white/50 text-caption2 ml-1">x{quantity}</span> : ""}</span>
          {(duration || staffName) && (
            <span className="text-caption2 text-white/40 tracking-wider uppercase mt-1">
              {duration}{duration && staffName ? " • " : ""}{staffName}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-subheading font-mono text-white tracking-tight group-hover:opacity-0 transition-opacity">
          <CurrencyDisplay amount={price} />
        </span>
        <div className="absolute right-5 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <Button 
              onClick={(e) => {
                e.stopPropagation()
                onEdit()
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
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
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/50 hover:text-red-400 hover:bg-red-400/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
