// AdoreU — Platform Shell (Fresha 2.0 Redesign)
// Design: Icon sidebar + optional sub-nav panel + content area.
// Wires global quick-actions, notification panel, performance insights.

"use client"

import { useState, useEffect, Suspense, useRef } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Sidebar, type NavItemConfig } from "@/components/layout/sidebar"
import { SubNavigationPanel } from "@/components/layout/sub-navigation-panel"
import { TopBar } from "@/components/layout/top-bar"
import { BookAppointmentSheet } from "@/domains/scheduling/components/book-appointment-sheet"
import { BlockTimeDialog } from "@/domains/scheduling/components/block-time-dialog"
import { TransactionWorkspaceSheet } from "@/domains/revenue/components/transaction-workspace-sheet"
import { PerformanceInsightsPanel } from "@/components/layout/performance-insights-panel"
import { NotificationPanel } from "@/components/layout/notification-center"
import { ActiveServicesFooter } from "@/components/layout/active-services-footer"
import { QuickWalkInSheet } from "@/domains/scheduling/components/quick-walk-in-sheet"
import { CommandPalette } from "@/components/layout/command-palette"
import { LockScreen } from "@/components/layout/lock-screen"
import { lockScreenAction } from "@/domains/team/actions/staff-switch.actions"
import {
  WorkspaceProvider,
  type WorkspaceContextValue,
} from "@/lib/workspace-context"
import { signOut } from "@/platform/workspace/actions/auth-actions"


interface PlatformShellProps {
  session: WorkspaceContextValue
  children: React.ReactNode
}

export function PlatformShell({ session, children }: PlatformShellProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [bookingOpen, setBookingOpen] = useState(false)
  const [blockTimeOpen, setBlockTimeOpen] = useState(false)
  const [quickSaleOpen, setQuickSaleOpen] = useState(false)
  const [walkInOpen, setWalkInOpen] = useState(false)
  const [checkoutAppt, setCheckoutAppt] = useState<any>(null)
  const [insightsOpen, setInsightsOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  // Sub-navigation state
  const [subNavItem, setSubNavItem] = useState<NavItemConfig | null>(null)
  const [subNavOpen, setSubNavOpen] = useState(false)

  // Lock screen state
  const [localLocked, setLocalLocked] = useState(session.isLocked)

  const prevPathnameRef = useRef(pathname)

  // Sync sub-navigation with current route
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname
      
      if (subNavOpen && subNavItem) {
        const isStillActive = 
          pathname === subNavItem.href || 
          pathname.startsWith(`${subNavItem.href}/`) ||
          (subNavItem.subItems?.some(sub => pathname === sub.href || pathname.startsWith(`${sub.href}/`)))
          
        if (!isStillActive) {
          // Add a small delay for smoother transitions
          const timer = setTimeout(() => {
            setSubNavOpen(false)
            setSubNavItem(null)
          }, 150)
          return () => clearTimeout(timer)
        }
      }
    }
  }, [pathname, subNavOpen, subNavItem])

  function handleSubNavOpen(item: NavItemConfig | null) {
    if (!item) {
      setSubNavOpen(false)
      setSubNavItem(null)
      return
    }
    // F3 fix: always open sub-nav for items with children (no toggle-close)
    // Users can close via the panel's chevron/close button
    setSubNavItem(item)
    setSubNavOpen(true)
  }

  function handleSubNavClose() {
    setSubNavOpen(false)
    setSubNavItem(null)
  }

  useEffect(() => {
    const handleOpenQuickSale = () => setQuickSaleOpen(true)
    const handleOpenBooking = () => setBookingOpen(true)
    const handleOpenWalkIn = () => setWalkInOpen(true)
    const handleOpenBlockTime = () => setBlockTimeOpen(true)
    
    window.addEventListener("open-quick-sale", handleOpenQuickSale)
    window.addEventListener("open-booking", handleOpenBooking)
    window.addEventListener("open-walk-in", handleOpenWalkIn)
    window.addEventListener("open-block-time", handleOpenBlockTime)

    // F7: Global keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip if user is typing in an input
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target as HTMLElement)?.isContentEditable) return

      if (e.key === "Escape") {
        setBookingOpen(false)
        setBlockTimeOpen(false)
        setQuickSaleOpen(false)
        setWalkInOpen(false)
        setInsightsOpen(false)
        setNotificationsOpen(false)
        return
      }

      // Only fire shortcuts without modifiers (no Cmd/Ctrl combos)
      if (e.metaKey || e.ctrlKey || e.altKey) return

      switch (e.key.toLowerCase()) {
        case "n": setBookingOpen(true); e.preventDefault(); break
        case "s": setQuickSaleOpen(true); e.preventDefault(); break
        case "w": setWalkInOpen(true); e.preventDefault(); break
        case "b": setBlockTimeOpen(true); e.preventDefault(); break
        case "/": setSearchOpen(true); e.preventDefault(); break
        case "l": 
          if (!localLocked) {
            setLocalLocked(true)
            lockScreenAction().catch(console.error)
          }
          e.preventDefault()
          break
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    
    // Auto-lock timer
    let idleTimer: NodeJS.Timeout
    let lastActive = Date.now()
    const timeoutMs = (session.workspace.autoLockTimeout || 5) * 60000

    const resetIdleTimer = () => {
      clearTimeout(idleTimer)
      idleTimer = setTimeout(() => {
        setLocalLocked(true)
        lockScreenAction().catch(console.error)
      }, timeoutMs)
    }

    const onActivity = () => {
      const now = Date.now()
      if (now - lastActive > 1000) {
        lastActive = now
        resetIdleTimer()
      }
    }

    const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart']
    activityEvents.forEach(e => document.addEventListener(e, onActivity, { capture: true, passive: true }))
    resetIdleTimer() // Start timer initially
    
    return () => {
      window.removeEventListener("open-quick-sale", handleOpenQuickSale)
      window.removeEventListener("open-booking", handleOpenBooking)
      window.removeEventListener("open-walk-in", handleOpenWalkIn)
      window.removeEventListener("open-block-time", handleOpenBlockTime)
      window.removeEventListener("keydown", handleKeyDown)
      
      activityEvents.forEach(e => document.removeEventListener(e, onActivity, { capture: true }))
      clearTimeout(idleTimer)
    }
  }, [localLocked, session.workspace.autoLockTimeout])

  return (
    <WorkspaceProvider value={session}>
      <LockScreen 
        open={localLocked || session.isLocked} 
        onUnlock={() => setLocalLocked(false)} 
      />
      <div className="flex flex-col h-[100dvh] overflow-hidden bg-adu-background">
        {/* Global Top Bar (Spans full width) */}
        <TopBar
          onNewAppointment={() => setBookingOpen(true)}
          onBlockTime={() => setBlockTimeOpen(true)}
          onQuickSale={() => setQuickSaleOpen(true)}
          onWalkIn={() => setWalkInOpen(true)}
          onInsightsOpen={() => setInsightsOpen(true)}
          onNotificationsOpen={() => setNotificationsOpen(true)}
          onSearchOpen={() => setSearchOpen(true)}
        />

        <div className="flex flex-1 overflow-hidden">
          {/* Icon-only Sidebar - Hidden on mobile */}
          <div className="hidden md:flex h-full shrink-0">
            <Sidebar
            user={{
              fullName: session.user.fullName,
              role: session.membership.roleName,
              avatarUrl: session.user.avatarUrl ?? undefined,
            }}
            workspace={{
              name: session.workspace.name,
            }}
            onSignOut={() => signOut()}
            onSubNavOpen={handleSubNavOpen}
            activeSubNavId={subNavOpen ? subNavItem?.id : null}
          />
          </div>

          {/* Sub-Navigation Panel (slides out when clicking sidebar icons with children) */}
          <Suspense fallback={null}>
            <SubNavigationPanel
              item={subNavItem}
              open={subNavOpen}
              onClose={handleSubNavClose}
            />
          </Suspense>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <main
            id="main-content"
            role="main"
            aria-label="Application content"
            data-lenis-prevent="true"
            className="flex-1 flex flex-col min-h-0 overflow-y-auto px-0 pb-0 bg-adu-background custom-scrollbar relative"
          >
            {children}
          </main>
            <ActiveServicesFooter />
          </div>
        </div>

        {/* Global Appointment Booking */}
        <BookAppointmentSheet
          open={bookingOpen}
          onOpenChange={setBookingOpen}
          onCheckoutRequested={(appt) => {
            setBookingOpen(false)
            setCheckoutAppt(appt)
            setQuickSaleOpen(true)
          }}
          onBooked={() => {
            setBookingOpen(false)
            router.refresh()
          }}
        />

        {/* Global Block Time */}
        <BlockTimeDialog
          open={blockTimeOpen}
          onOpenChange={setBlockTimeOpen}
        />

        {/* Global Transaction Workspace (Unattached Quick Sale) */}
        <TransactionWorkspaceSheet
          open={quickSaleOpen}
          onOpenChange={(open) => {
            setQuickSaleOpen(open)
            if (!open) setCheckoutAppt(null)
          }}
          appointment={checkoutAppt}
          onComplete={() => {
            setQuickSaleOpen(false)
            setCheckoutAppt(null)
          }}
        />

        {/* Performance Insights Panel */}
        <PerformanceInsightsPanel
          open={insightsOpen}
          onOpenChange={setInsightsOpen}
        />

        {/* Notification Panel */}
        <NotificationPanel
          open={notificationsOpen}
          onOpenChange={setNotificationsOpen}
        />

        {/* Walk-in Quick Sheet */}
        <QuickWalkInSheet
          open={walkInOpen}
          onOpenChange={setWalkInOpen}
          onSuccess={() => {
            setWalkInOpen(false)
            router.refresh()
          }}
        />

        {/* Global Command Palette / Search */}
        <CommandPalette
          open={searchOpen}
          onOpenChange={setSearchOpen}
          onNewAppointment={() => { setSearchOpen(false); setBookingOpen(true) }}
          onQuickSale={() => { setSearchOpen(false); setQuickSaleOpen(true) }}
          onWalkIn={() => { setSearchOpen(false); setWalkInOpen(true) }}
        />
      </div>
    </WorkspaceProvider>
  )
}
