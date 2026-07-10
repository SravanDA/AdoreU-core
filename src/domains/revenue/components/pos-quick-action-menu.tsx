"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreVertical, Tag, FileText, Percent, Save, Trash2, Coins } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PosQuickActionMenuProps {
  onAddTip: () => void
  onAddCartDiscount: () => void
  onAddSaleNote: () => void
  onAddServiceCharge: () => void
  onSaveAsDraft: () => void
  onCancelSale: () => void
}

export function PosQuickActionMenu({
  onAddTip,
  onAddCartDiscount,
  onAddSaleNote,
  onAddServiceCharge,
  onSaveAsDraft,
  onCancelSale
}: PosQuickActionMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="w-12 h-12 flex items-center justify-center rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white transition-colors border border-white/15">
        <MoreVertical className="w-5 h-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 bg-black border-white/15 text-white p-2">
        <div className="text-xs font-semibold text-adu-text-muted px-2 py-1.5 uppercase tracking-wider cursor-default select-none">
          Quick actions
        </div>
        
        <DropdownMenuItem onClick={onAddTip} className="flex items-center gap-3 px-2 py-2.5 text-body cursor-pointer hover:bg-white/[0.06] rounded-[20px] focus:bg-white/[0.06] focus:text-white">
          <Coins className="w-4 h-4 text-adu-text-secondary" />
          <span>Add tip</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={onAddCartDiscount} className="flex items-center gap-3 px-2 py-2.5 text-body cursor-pointer hover:bg-white/[0.06] rounded-[20px] focus:bg-white/[0.06] focus:text-white">
          <Tag className="w-4 h-4 text-adu-text-secondary" />
          <span>Add cart discount</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={onAddSaleNote} className="flex items-center gap-3 px-2 py-2.5 text-body cursor-pointer hover:bg-white/[0.06] rounded-[20px] focus:bg-white/[0.06] focus:text-white">
          <FileText className="w-4 h-4 text-adu-text-secondary" />
          <span>Add sale note</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={onAddServiceCharge} className="flex items-center gap-3 px-2 py-2.5 text-body cursor-pointer hover:bg-white/[0.06] rounded-[20px] focus:bg-white/[0.06] focus:text-white">
          <Percent className="w-4 h-4 text-adu-text-secondary" />
          <span>Add service charge</span>
        </DropdownMenuItem>

        <div className="h-[1px] bg-white/[0.06] my-1.5" />
        
        <DropdownMenuItem onClick={onSaveAsDraft} className="flex items-center gap-3 px-2 py-2.5 text-body cursor-pointer hover:bg-white/[0.06] rounded-[20px] focus:bg-white/[0.06] focus:text-white">
          <span>Save as draft</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={onCancelSale} className="flex items-center gap-3 px-2 py-2.5 text-body text-red-400 cursor-pointer hover:bg-red-400/10 rounded-[20px] focus:bg-red-400/10 focus:text-red-400">
          <span>Cancel sale</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
