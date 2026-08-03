// AdoreU — Top Bar (Fresha 1:1 Redesign)
// Layout: Logo left | spacer | "Activate plan" pill | Search · Insights · Notifications · Chat icons | User avatar

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Search, BarChart3, Bell, MessageSquare, ChevronRight, Settings, Plus, Calendar, Clock, ShoppingBag, UserPlus, Lock } from "lucide-react"
import { InboxDrawer } from "@/components/layout/inbox-drawer"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useWorkspace } from "@/lib/workspace-context"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface TopBarProps {
  onNewAppointment?: () => void
  onBlockTime?: () => void
  onQuickSale?: () => void
  onWalkIn?: () => void
  onInsightsOpen?: () => void
  onNotificationsOpen?: () => void
  onSearchOpen?: () => void
}

export function TopBar({
  onNewAppointment,
  onBlockTime,
  onQuickSale,
  onWalkIn,
  onInsightsOpen,
  onNotificationsOpen,
  onSearchOpen,
}: TopBarProps) {
  const workspace = useWorkspace()
  const initials =
    workspace?.user?.fullName
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "AU"
      
  const handleManualLock = () => {
    // Fire a custom event that platform-shell will catch and handle
    const event = new KeyboardEvent('keydown', { key: 'l' })
    window.dispatchEvent(event)
  }

  return (
    <header className="flex items-center h-[60px] shrink-0 border-b border-adu-border bg-adu-background">
      {/* Left: Logo */}
      <div className="w-[80px] h-full flex items-center justify-center shrink-0">
        <Link href="/calendar" className="flex items-center justify-center h-full group">
          <span className="text-base font-semibold tracking-tight text-adu-text opacity-90 group-hover:opacity-100 transition-opacity">
            AdoreU
          </span>
        </Link>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right: Actions */}
      <div className="flex items-center gap-5 pr-5">
        
        {/* Quick Action Button */}
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Quick Actions"
            className="flex items-center justify-center w-8 h-8 rounded-full bg-adu-neon text-white border-transparent hover:opacity-90 text-adu-text-inverse transition-colors border-none outline-none cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-adu-background border-adu-border text-adu-text">
            <DropdownMenuItem onClick={onNewAppointment} className="cursor-pointer hover:bg-adu-surface-hover focus:bg-adu-surface-hover">
              <Calendar className="h-4 w-4" />
              <span>Appointment</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onBlockTime} className="cursor-pointer hover:bg-adu-surface-hover focus:bg-adu-surface-hover">
              <Clock className="h-4 w-4" />
              <span>Block time</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onWalkIn} className="cursor-pointer hover:bg-adu-surface-hover focus:bg-adu-surface-hover">
              <UserPlus className="h-4 w-4" />
              <span>Walk-in</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onQuickSale} className="cursor-pointer hover:bg-adu-surface-hover focus:bg-adu-surface-hover">
              <ShoppingBag className="h-4 w-4" />
              <span>Retail Sale</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>



        {/* Icon Row */}
        <div className="flex items-center gap-4 text-adu-text-secondary">
          <button
            aria-label="Search"
            onClick={onSearchOpen}
            className="transition-all hover:scale-105 active:scale-95 hover:text-adu-text"
            title="Search"
          >
            <Search className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            aria-label="Insights"
            onClick={onInsightsOpen}
            className="transition-all hover:scale-105 active:scale-95 hover:text-adu-text"
            title="Insights"
          >
            <BarChart3 className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            aria-label="Notifications"
            onClick={onNotificationsOpen}
            className="transition-all hover:scale-105 active:scale-95 hover:text-adu-text"
            title="Notifications"
          >
            <Bell className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <div className="transition-all hover:scale-105 active:scale-95">
            <InboxDrawer
              icon={
                <MessageSquare
                  className="w-5 h-5 transition-colors hover:text-adu-text"
                  strokeWidth={1.5}
                />
              }
            />
          </div>
        </div>

        {/* User Avatar & Lock */}
        <div className="flex items-center gap-3">
          <button
            aria-label="Lock screen"
            onClick={handleManualLock}
            className="transition-all hover:scale-105 active:scale-95 text-adu-text-muted hover:text-adu-text"
            title="Lock screen (L)"
          >
            <Lock className="w-4 h-4" strokeWidth={1.5} />
          </button>
          
          <div className="w-[32px] h-[32px] rounded-full bg-adu-surface0 border border-adu-border text-adu-text flex items-center justify-center text-caption1 transition-all hover:bg-adu-surface-hover hover:scale-105 active:scale-95 cursor-pointer" title={`Active: ${workspace?.user?.fullName || "Owner"}`}>
            {workspace?.user?.avatarUrl ? (
              <img src={workspace.user.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
            ) : initials}
          </div>
        </div>
      </div>
    </header>
  )
}

export function TopBarPlaceholder({ title }: { title?: string }) {
  return (
    <div className="h-[60px] shrink-0 border-b border-adu-border bg-adu-background flex items-center px-6">
      {title && <h1 className="text-subheading text-adu-text">{title}</h1>}
    </div>
  )
}
