// AdoreU — Top Bar (Fresha 1:1 Redesign)
// Layout: Logo left | spacer | "Activate plan" pill | Search · Insights · Notifications · Chat icons | User avatar

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Search, Bell, MessageSquare, ChevronRight, Settings, Plus, Calendar, Clock, ShoppingBag, UserPlus } from "lucide-react"
import { InboxDrawer } from "@/components/layout/inbox-drawer"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

interface TopBarProps {
  onNewAppointment?: () => void
  onBlockTime?: () => void
  onQuickSale?: () => void
  onNotificationsOpen?: () => void
  onSearchOpen?: () => void
}

export function TopBar({
  onNewAppointment,
  onBlockTime,
  onQuickSale,
  onNotificationsOpen,
  onSearchOpen,
}: TopBarProps) {

  return (
    <header className="flex items-center h-[60px] shrink-0 border-b border-adu-border bg-adu-background">
      {/* Left: Logo */}
      <div className="w-[80px] h-full flex items-center justify-center shrink-0">
        <Link href="/calendar" className="flex items-center justify-center h-full group">
          <span className="text-base font-medium tracking-tight text-adu-text opacity-90 group-hover:opacity-100 transition-opacity">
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
          <DropdownMenuTrigger render={
            <Button variant="default" size="icon" aria-label="Quick Actions" className="w-8 h-8 rounded-full shrink-0">
              <Plus className="size-4 !stroke-[2.5px]" />
            </Button>
          } />
          <DropdownMenuContent align="end" className="w-56 bg-adu-background border-adu-border text-adu-text">
            <DropdownMenuItem onClick={onNewAppointment} className="cursor-pointer hover:bg-adu-surface-hover focus:bg-adu-surface-hover">
              <Calendar className="h-4 w-4" />
              <span>Appointment</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onBlockTime} className="cursor-pointer hover:bg-adu-surface-hover focus:bg-adu-surface-hover">
              <Clock className="h-4 w-4" />
              <span>Block time</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onQuickSale} className="cursor-pointer hover:bg-adu-surface-hover focus:bg-adu-surface-hover">
              <ShoppingBag className="h-4 w-4" />
              <span>Quick sale</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>



        {/* Icon Row & User */}
        <div className="flex items-center gap-2 text-adu-text-muted">
          <button
            aria-label="Search"
            onClick={onSearchOpen}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-transparent hover:bg-adu-surface-hover transition-colors outline-none cursor-pointer hover:text-adu-text"
            title="Search"
          >
            <Search className="w-5 h-5" strokeWidth={1.5} />
          </button>
          
          <button
            aria-label="Notifications"
            onClick={onNotificationsOpen}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-transparent hover:bg-adu-surface-hover transition-colors outline-none cursor-pointer hover:text-adu-text"
            title="Notifications"
          >
            <Bell className="w-5 h-5" strokeWidth={1.5} />
          </button>
          
          <div className="flex items-center justify-center">
            <InboxDrawer
              icon={
                <MessageSquare
                  className="w-5 h-5"
                  strokeWidth={1.5}
                />
              }
            />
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
