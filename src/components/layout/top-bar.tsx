// AdoreU — Top Bar (Fresha 1:1 Redesign)
// Layout: Logo left | spacer | "Activate plan" pill | Search · Insights · Notifications · Chat icons | User avatar

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Search, Bell, MessageSquare, ChevronRight, Settings, Plus, Calendar, Clock, ShoppingBag, UserPlus, Banknote, Sparkles } from "lucide-react"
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
  onCashDrawerOpen?: () => void
  onRecallSentinelOpen?: () => void
  onNotificationsOpen?: () => void
  onSearchOpen?: () => void
}

export function TopBar({
  onNewAppointment,
  onBlockTime,
  onQuickSale,
  onCashDrawerOpen,
  onRecallSentinelOpen,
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
      <div className="flex items-center gap-4 pr-5">
        
        {/* Live Till Float Pill */}
        <button
          onClick={onCashDrawerOpen}
          aria-label="Open Cash Drawer & Till Float"
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border border-adu-border bg-adu-surface hover:bg-adu-surface-hover hover:border-adu-border-strong transition-all text-caption font-medium text-adu-text cursor-pointer"
          title="Cash Drawer & Live Till Status"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-adu-text-muted">Till:</span>
          <span className="text-adu-text font-semibold">Active</span>
        </button>

        {/* Quick Action Button */}
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button variant="default" size="icon" aria-label="Quick Actions" className="w-8 h-8 rounded-[6px] bg-foreground text-background hover:bg-foreground/90 shrink-0 cursor-pointer transition-colors shadow-none">
              <Plus className="size-4 stroke-[2.5px]" />
            </Button>
          } />
          <DropdownMenuContent align="end" className="w-56 bg-popover border border-border text-popover-foreground rounded-lg p-1.5 shadow-md z-50">
            <DropdownMenuItem onClick={onNewAppointment} className="cursor-pointer hover:bg-muted focus:bg-muted rounded-md text-xs py-1.5 gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>Appointment</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onBlockTime} className="cursor-pointer hover:bg-muted focus:bg-muted rounded-md text-xs py-1.5 gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>Block time</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onQuickSale} className="cursor-pointer hover:bg-muted focus:bg-muted rounded-md text-xs py-1.5 gap-2">
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
              <span>Quick sale</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onCashDrawerOpen} className="cursor-pointer hover:bg-muted focus:bg-muted rounded-md text-xs py-1.5 gap-2">
              <Banknote className="h-4 w-4 text-muted-foreground" />
              <span>Cash drawer / float</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onRecallSentinelOpen} className="cursor-pointer hover:bg-muted focus:bg-muted rounded-md text-xs py-1.5 gap-2">
              <Sparkles className="h-4 w-4 text-muted-foreground" />
              <span>Recall sentinel</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Icon Row & User */}
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <button
            aria-label="Search"
            onClick={onSearchOpen}
            className="w-8 h-8 flex items-center justify-center rounded-[6px] bg-transparent hover:bg-muted hover:text-foreground transition-colors outline-none cursor-pointer"
            title="Search (/ or ⌘K)"
          >
            <Search className="w-4 h-4" strokeWidth={1.75} />
          </button>
          
          <button
            aria-label="Notifications"
            onClick={onNotificationsOpen}
            className="w-8 h-8 flex items-center justify-center rounded-[6px] bg-transparent hover:bg-muted hover:text-foreground transition-colors outline-none cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" strokeWidth={1.75} />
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
