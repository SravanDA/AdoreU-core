// AdoreU — Top Bar (Fresha 1:1 Redesign)
// Layout: Logo left | spacer | "Activate plan" pill | Search · Insights · Notifications · Chat icons | User avatar

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Search, BarChart3, Bell, MessageSquare, ChevronRight, Settings } from "lucide-react"
import { InboxDrawer } from "@/components/layout/inbox-drawer"
import { useWorkspace } from "@/lib/workspace-context"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface TopBarProps {
  onNewAppointment?: () => void
  onBlockTime?: () => void
  onQuickSale?: () => void
  onInsightsOpen?: () => void
  onNotificationsOpen?: () => void
  onSearchOpen?: () => void
}

export function TopBar({
  onNewAppointment,
  onBlockTime,
  onQuickSale,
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

  return (
    <header className="flex items-center h-[60px] shrink-0 border-b border-white/10 bg-black">
      {/* Left: Logo */}
      <div className="w-[72px] h-full flex items-center justify-center border-r border-white/10 shrink-0">
        <Link href="/today" className="flex items-center justify-center h-full group">
          <Image
            src="/logo-adoreu-new.png"
            alt="AdoreU"
            width={32}
            height={32}
            className="opacity-90 group-hover:opacity-100 transition-opacity"
            priority
          />
        </Link>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right: Actions */}
      <div className="flex items-center gap-5 pr-5">
        {/* Activate Plan Pill — Fresha's amber gradient CTA */}
        <button
          aria-label="Activate plan"
          className="flex items-center gap-2 h-9 px-4 rounded-full text-body2 font-semibold text-white transition-all hover:opacity-90 active:scale-[0.97]"
          style={{
            background: "linear-gradient(135deg, #B8860B 0%, #DAA520 50%, #CD853F 100%)",
          }}
        >
          <Settings className="w-4 h-4" strokeWidth={1.75} />
          <span>Activate plan</span>
          <ChevronRight className="w-3.5 h-3.5 opacity-70" strokeWidth={2} />
        </button>

        {/* Icon Row */}
        <div className="flex items-center gap-4 text-white/60">
          <button
            aria-label="Search"
            onClick={onSearchOpen}
            className="transition-all hover:scale-105 active:scale-95 hover:text-white"
            title="Search"
          >
            <Search className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            aria-label="Insights"
            onClick={onInsightsOpen}
            className="transition-all hover:scale-105 active:scale-95 hover:text-white"
            title="Insights"
          >
            <BarChart3 className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <button
            aria-label="Notifications"
            onClick={onNotificationsOpen}
            className="transition-all hover:scale-105 active:scale-95 hover:text-white"
            title="Notifications"
          >
            <Bell className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <div className="transition-all hover:scale-105 active:scale-95">
            <InboxDrawer
              icon={
                <MessageSquare
                  className="w-5 h-5 transition-colors hover:text-white"
                  strokeWidth={1.5}
                />
              }
            />
          </div>
        </div>

        {/* User Avatar */}
        <div className="w-[32px] h-[32px] rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center text-caption1 transition-all hover:bg-white/20 hover:scale-105 active:scale-95">
          {initials}
        </div>
      </div>
    </header>
  )
}

export function TopBarPlaceholder({ title }: { title?: string }) {
  return (
    <div className="h-[60px] shrink-0 border-b border-white/10 bg-black flex items-center px-6">
      {title && <h1 className="text-subheading text-white">{title}</h1>}
    </div>
  )
}
