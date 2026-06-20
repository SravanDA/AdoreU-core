// AdoreU — Top Bar
// Design: Generous height. Calm. Search + subtle action buttons.
// Emotion: Confident, minimal.

"use client"

import { Search, Plus } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface TopBarProps {
  onSearchOpen?: () => void
  onNewAppointment?: () => void
  onBlockTime?: () => void
  onQuickSale?: () => void
}

export function TopBar({ onSearchOpen, onNewAppointment, onBlockTime, onQuickSale }: TopBarProps) {
  return (
    <header className="flex items-center justify-between h-20 px-4 md:px-12 shrink-0 border-b border-white/[0.08] bg-adu-background">
      {/* Search */}
      <button
        onClick={onSearchOpen}
        className="flex items-center gap-3 w-10 md:w-[280px] rounded-none px-0 md:px-4 py-2.5 text-[13px] font-medium tracking-wide text-transparent md:text-adu-text-muted bg-transparent md:bg-white/[0.02] border border-transparent md:border-white/[0.08] hover:bg-white/[0.04] transition-colors justify-center md:justify-start"
      >
        <Search className="w-5 h-5 md:w-4 md:h-4 shrink-0 text-white md:opacity-50" />
        <span className="hidden md:inline">Search</span>
      </button>

      {/* Action buttons */}
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <button className="w-10 h-10 flex items-center justify-center rounded-none text-white bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.08] transition-all">
              <Plus className="w-4 h-4" />
            </button>
          } />
          <DropdownMenuContent align="end" className="w-48 bg-adu-background border border-white/[0.08] text-white rounded-none shadow-2xl p-0">
            <DropdownMenuItem onClick={onQuickSale} className="hover:bg-white/[0.04] focus:bg-white/[0.04] cursor-pointer rounded-none border-b border-white/[0.04] px-4 py-3 text-[12px] uppercase tracking-wider font-bold">
              Quick Sale
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onBlockTime} className="hover:bg-white/[0.04] focus:bg-white/[0.04] cursor-pointer rounded-none px-4 py-3 text-[12px] uppercase tracking-wider font-bold">
              Block Time
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        <button
          onClick={onNewAppointment}
          className="px-4 md:px-6 py-2.5 rounded-none text-[12px] uppercase tracking-wider font-bold text-black bg-white hover:bg-gray-200 transition-colors ml-1 md:ml-2"
        >
          <span className="hidden md:inline">Appointment</span>
          <span className="inline md:hidden">New</span>
        </button>
      </div>
    </header>
  )
}
