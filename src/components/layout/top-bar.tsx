// AdoreU — Top Bar (Reference Dashboard Aesthetics)
// Design: 64px header. Circular icon buttons. Pill CTA.
// Matches the exact visual language of the reference Sales Team dashboard.

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Search, Plus, BarChart3, Bell, MessageSquare, Users, ChevronRight } from "lucide-react"
import { getDailyRevenueReport } from "@/domains/revenue/actions/reports.actions"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { GlobalSearchBar } from "@/components/search/global-search-bar"
import { InboxDrawer } from "@/components/layout/inbox-drawer"
import { toast } from "sonner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface TopBarProps {
  onNewAppointment?: () => void
  onBlockTime?: () => void
  onQuickSale?: () => void
  onInsightsOpen?: () => void
  onNotificationsOpen?: () => void
}

export function TopBar({
  onNewAppointment,
  onBlockTime,
  onQuickSale,
  onInsightsOpen,
  onNotificationsOpen,
}: TopBarProps) {
  const [todayRevenue, setTodayRevenue] = useState(0)

  useEffect(() => {
    getDailyRevenueReport().then((res) => {
      if (res.success) {
        setTodayRevenue(res.data.totalCollected)
      }
    })
  }, [])

  return (
    // 72px height — perfect square with sidebar
    <header className="flex items-center justify-between h-[56px] pr-6 shrink-0 border-b border-white/10 bg-black">
      {/* Left: Logo */}
      <div className="w-20 h-full flex items-center justify-center border-r border-white/10 shrink-0">
        <Link href="/today" className="flex items-center justify-center h-full group">
          <Image
            src="/logo-adoreu-new.png"
            alt="AdoreU"
            width={36}
            height={36}
            className="opacity-90 group-hover:opacity-100 transition-opacity"
            priority
          />
        </Link>
      </div>

      {/* Center: Global Search */}
      <div className="absolute left-1/2 -translate-x-1/2 w-full max-w-[640px] px-4 pointer-events-none z-10">
        <div className="pointer-events-auto">
          <GlobalSearchBar />
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-5">
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <button 
              aria-label="New Actions"
              className="w-8 h-8 rounded-full bg-[#006AFE] hover:bg-[#006AFE]/80 text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
          } />
          <DropdownMenuContent align="end" className="w-48 bg-[#1A1A1A] border-white/10 text-white rounded-[16px] shadow-xl p-1">
            <DropdownMenuItem onClick={onNewAppointment} className="cursor-pointer focus:bg-white/10 focus:text-white rounded-[12px] px-3 py-2.5 text-body2">
              New Appointment
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onBlockTime} className="cursor-pointer focus:bg-white/10 focus:text-white rounded-[12px] px-3 py-2.5 text-body2">
              Block Time
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onQuickSale} className="cursor-pointer focus:bg-white/10 focus:text-white rounded-[12px] px-3 py-2.5 text-body2">
              Quick Sale
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-4 text-white/60">
          <button 
            aria-label="Search"
            onClick={() => {
              const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
              if (searchInput) searchInput.focus();
              else toast.info("Global Search command palette (⌘K) is not mounted in this view yet.");
            }} className="transition-all hover:scale-105 active:scale-95 hover:text-white" title="Search"><Search className="w-5 h-5" strokeWidth={1.5} /></button>
          <button 
            aria-label="Insights"
            onClick={onInsightsOpen} className="transition-all hover:scale-105 active:scale-95 hover:text-white" title="Insights"><BarChart3 className="w-5 h-5" strokeWidth={1.5} /></button>
          <button 
            aria-label="Notifications"
            onClick={onNotificationsOpen} className="transition-all hover:scale-105 active:scale-95 hover:text-white" title="Notifications"><Bell className="w-5 h-5" strokeWidth={1.5} /></button>
          <div className="transition-all hover:scale-105 active:scale-95">
            <InboxDrawer icon={<MessageSquare className="w-5 h-5 transition-colors hover:text-white" strokeWidth={1.5} />} />
          </div>
        </div>

        <button 
          aria-label="User Profile"
          className="w-[30px] h-[30px] rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center text-caption1 transition-all hover:bg-white/20 hover:scale-105 active:scale-95 ml-1"
        >
          SS
        </button>
      </div>
    </header>
  )
}

export function TopBarPlaceholder({ title }: { title?: string }) {
  return (
    <div className="h-[72px] shrink-0 border-b border-white/15 bg-black flex items-center px-6">
      {title && <h1 className="text-subheading text-white">{title}</h1>}
    </div>
  )
}

