// AdoreU — Platform Shell (Fresha 2.0 Redesign)
// Design: Icon sidebar + optional sub-nav panel + content area.
// Wires global quick-actions, notification panel, performance insights.

"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import Link from "next/link"
import dynamic from "next/dynamic"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { luxurySpring, luxuryVariants } from "@/lib/framer-motion"
import { Sidebar, NAV_SECTIONS } from "@/components/layout/sidebar"
import { TopBar } from "@/components/layout/top-bar"
import { CommandPalette } from "@/components/layout/command-palette"
import { LockScreen } from "@/components/layout/lock-screen"
import { lockScreenAction } from "@/domains/team/actions/staff-switch.actions"
import {
  WorkspaceProvider,
  type WorkspaceContextValue,
} from "@/lib/workspace-context"
import { signOut } from "@/platform/workspace/actions/auth-actions"

// Lazy-load heavy modal components — only loaded when user triggers them
const BookAppointmentSheet = dynamic(() => import("@/domains/scheduling/components/book-appointment-sheet").then(mod => mod.BookAppointmentSheet), { ssr: false, loading: () => null })
const BlockTimeDialog = dynamic(() => import("@/domains/scheduling/components/block-time-dialog").then(mod => mod.BlockTimeDialog), { ssr: false, loading: () => null })
const TransactionWorkspaceSheet = dynamic(() => import("@/domains/revenue/components/transaction-workspace-sheet").then(mod => mod.TransactionWorkspaceSheet), { ssr: false, loading: () => null })
const PerformanceInsightsPanel = dynamic(() => import("@/components/layout/performance-insights-panel").then(m => ({ default: m.PerformanceInsightsPanel })), { ssr: false, loading: () => null })
const NotificationPanel = dynamic(() => import("@/components/layout/notification-center").then(m => ({ default: m.NotificationPanel })), { ssr: false, loading: () => null })
const CashDrawerDialog = dynamic(() => import("@/domains/revenue/components/cash-drawer-dialog").then(mod => mod.CashDrawerDialog), { ssr: false, loading: () => null })
const ClientRecallSentinelDialog = dynamic(() => import("@/domains/guest/components/client-recall-sentinel-dialog").then(mod => mod.ClientRecallSentinelDialog), { ssr: false, loading: () => null })

interface PlatformShellProps {
  session: WorkspaceContextValue
  children: React.ReactNode
}

export function PlatformShell({ session, children }: PlatformShellProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [bookingOpen, setBookingOpen] = useState(false)
  const [blockTimeOpen, setBlockTimeOpen] = useState(false)
  const [quickSaleOpen, setQuickSaleOpen] = useState(false)
  const [checkoutAppt, setCheckoutAppt] = useState<any>(null)
  const [insightsOpen, setInsightsOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [cashDrawerOpen, setCashDrawerOpen] = useState(false)
  const [recallSentinelOpen, setRecallSentinelOpen] = useState(false)
  const [submenuCollapsed, setSubmenuCollapsed] = useState(false)

  // Lock screen state
  const [localLocked, setLocalLocked] = useState(session.isLocked)

  const prevPathnameRef = useRef(pathname)

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname
    }
  }, [pathname])

  useEffect(() => {
    const handleOpenQuickSale = () => setQuickSaleOpen(true)
    const handleOpenBooking = () => setBookingOpen(true)
    const handleOpenBlockTime = () => setBlockTimeOpen(true)
    const handleOpenCashDrawer = () => setCashDrawerOpen(true)
    const handleOpenRecallSentinel = () => setRecallSentinelOpen(true)
    
    window.addEventListener("open-quick-sale", handleOpenQuickSale)
    window.addEventListener("open-booking", handleOpenBooking)
    window.addEventListener("open-block-time", handleOpenBlockTime)
    window.addEventListener("open-cash-drawer", handleOpenCashDrawer)
    window.addEventListener("open-recall-sentinel", handleOpenRecallSentinel)

    // F7: Global keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip if user is typing in an input
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target as HTMLElement)?.isContentEditable) return

      if (e.key === "Escape") {
        setBookingOpen(false)
        setBlockTimeOpen(false)
        setQuickSaleOpen(false)
        setSearchOpen(false)
        setCashDrawerOpen(false)
        setRecallSentinelOpen(false)
      }
      
      // "/" opens search/command palette
      if (e.key === "/" && !searchOpen) {
        e.preventDefault()
        setSearchOpen(true)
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

    const activityEvents = ['mousedown', 'keypress', 'touchstart'] as const
    activityEvents.forEach(e => document.addEventListener(e, onActivity, { capture: true, passive: true }))
    resetIdleTimer() // Start timer initially
    
    return () => {
      window.removeEventListener("open-quick-sale", handleOpenQuickSale)
      window.removeEventListener("open-booking", handleOpenBooking)
      window.removeEventListener("open-block-time", handleOpenBlockTime)
      window.removeEventListener("open-cash-drawer", handleOpenCashDrawer)
      window.removeEventListener("open-recall-sentinel", handleOpenRecallSentinel)
      window.removeEventListener("keydown", handleKeyDown)
      
      activityEvents.forEach(e => document.removeEventListener(e, onActivity, { capture: true }))
      clearTimeout(idleTimer)
    }
  }, [localLocked, session.workspace.autoLockTimeout, searchOpen])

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
          onCashDrawerOpen={() => setCashDrawerOpen(true)}
          onRecallSentinelOpen={() => setRecallSentinelOpen(true)}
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
          />
          </div>

          {/* Sub-navigation Panel */}
          {(() => {
            let activeMainItem = null
            for (const section of NAV_SECTIONS) {
              for (const item of section.items) {
                const basePath = item.href.split('?')[0]
                if (pathname === basePath || pathname.startsWith(`${basePath}/`)) {
                  activeMainItem = item
                  break
                }
              }
              if (activeMainItem) break
            }

            if (activeMainItem?.subItems && activeMainItem.subItems.length > 0) {
              const currentTab = searchParams?.get("tab")
              const currentPathAndQuery = currentTab ? `${pathname}?tab=${currentTab}` : pathname

              return (
                <div className="relative hidden md:flex h-full shrink-0 z-40">
                  <motion.div 
                    initial={false}
                    animate={{ 
                      width: submenuCollapsed ? 0 : 220,
                      borderRightWidth: submenuCollapsed ? 0 : 1
                    }}
                    transition={luxurySpring.fluid}
                    className="flex flex-col h-full border-border/50 bg-adu-background relative whitespace-nowrap overflow-hidden"
                  >
                    <div className="px-5 py-4 border-b border-border/10 shrink-0 flex items-center min-h-[53px]">
                      <AnimatePresence mode="wait">
                        {!submenuCollapsed && (
                          <motion.h2 
                            variants={luxuryVariants.fadeSlide}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="text-[13px] font-medium text-adu-text tracking-tight uppercase truncate"
                          >
                            {activeMainItem.label}
                          </motion.h2>
                        )}
                      </AnimatePresence>
                    </div>
                  <nav className="flex-1 overflow-y-auto py-3 px-3 flex flex-col gap-1 hide-scrollbar">
                    {activeMainItem.subItems.map((sub) => {
                      const isActive = currentPathAndQuery === sub.href || 
                        (sub.href.includes('?') ? currentPathAndQuery.startsWith(sub.href) : currentPathAndQuery.startsWith(sub.href + '?'))
                      
                      return (
                        <Link
                          key={sub.id}
                          href={sub.href}
                          prefetch={true}
                          className={`py-2 px-3 text-[13px] font-medium rounded-[8px] transition-colors duration-150 flex items-center ${
                            isActive 
                              ? "bg-adu-tint/[0.08] text-adu-text shadow-sm" 
                              : "text-adu-text-secondary hover:text-adu-text hover:bg-adu-tint/[0.04]"
                          }`}
                        >
                          <span className="truncate block w-full">
                            {sub.label}
                          </span>
                        </Link>
                      )
                    })}
                  </nav>
                  </motion.div>
                  {/* Circular Collapse Toggle Button on the border */}
                  <button 
                    onClick={() => setSubmenuCollapsed(!submenuCollapsed)}
                    className="absolute -right-[12px] top-6 w-6 h-6 bg-adu-background border border-border/20 rounded-full flex items-center justify-center text-adu-text-secondary hover:text-adu-text hover:bg-adu-tint/[0.04] transition-colors z-50 shadow-sm"
                    aria-label="Toggle Submenu"
                  >
                    {submenuCollapsed ? <ChevronRight size={14} strokeWidth={2.5} /> : <ChevronLeft size={14} strokeWidth={2.5} />}
                  </button>
                </div>
              )
            }
            return null
          })()}

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <main
            id="main-content"
            role="main"
            aria-label="Application content"
            data-lenis-prevent="true"
            className="flex-1 flex flex-col min-h-0 overflow-y-auto px-0 pb-0 bg-adu-surface custom-scrollbar relative"
          >
            {children}
          </main>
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

        {/* Global Cash Drawer & Till Management */}
        <CashDrawerDialog
          open={cashDrawerOpen}
          onOpenChange={setCashDrawerOpen}
        />

        {/* Global Client Recall Sentinel */}
        <ClientRecallSentinelDialog
          open={recallSentinelOpen}
          onOpenChange={setRecallSentinelOpen}
          onBookClient={(client) => {
            setRecallSentinelOpen(false)
            setBookingOpen(true)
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

        {/* Global Command Palette / Search */}
        <CommandPalette
          open={searchOpen}
          onOpenChange={setSearchOpen}
          onNewAppointment={() => { setSearchOpen(false); setBookingOpen(true) }}
          onQuickSale={() => { setSearchOpen(false); setQuickSaleOpen(true) }}
          onCashDrawerOpen={() => { setSearchOpen(false); setCashDrawerOpen(true) }}
          onRecallSentinelOpen={() => { setSearchOpen(false); setRecallSentinelOpen(true) }}
        />
      </div>
    </WorkspaceProvider>
  )
}
