// AdoreU — Platform Shell
// Design: Sidebar + content. Massive breathing room.
// Wires global quick-actions (Appointment + Block Time) from TopBar.

"use client"

import { useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { TopBar } from "@/components/layout/top-bar"
import { CommandPalette } from "@/components/search/command-palette"
import { BookAppointmentSheet } from "@/domains/appointments/components/book-appointment-sheet"
import { BlockTimeDialog } from "@/domains/appointments/components/block-time-dialog"
import { TransactionWorkspaceSheet } from "@/domains/checkout/components/transaction-workspace-sheet"
import { ActiveServicesFooter } from "@/components/layout/active-services-footer"
import {
  WorkspaceProvider,
  type WorkspaceContextValue,
} from "@/lib/workspace-context"
import { signOut } from "@/domains/workspace/actions/auth-actions"

interface PlatformShellProps {
  session: WorkspaceContextValue
  children: React.ReactNode
}

export function PlatformShell({ session, children }: PlatformShellProps) {
  const [bookingOpen, setBookingOpen] = useState(false)
  const [blockTimeOpen, setBlockTimeOpen] = useState(false)
  const [quickSaleOpen, setQuickSaleOpen] = useState(false)

  return (
    <WorkspaceProvider value={session}>
      <div className="flex h-screen overflow-hidden bg-adu-background">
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

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <TopBar
            onSearchOpen={() => document.dispatchEvent(new CustomEvent("open-command-palette"))}
            onNewAppointment={() => setBookingOpen(true)}
            onBlockTime={() => setBlockTimeOpen(true)}
            onQuickSale={() => setQuickSaleOpen(true)}
          />
          <main className="flex-1 overflow-y-auto px-0 pb-0 bg-adu-background">
            {children}
          </main>
          <ActiveServicesFooter />
        </div>

        <CommandPalette />

        {/* Global Appointment Booking */}
        <BookAppointmentSheet
          open={bookingOpen}
          onOpenChange={setBookingOpen}
          onBooked={() => {
            setBookingOpen(false)
            // Page-level components will refresh on their own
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
          onOpenChange={setQuickSaleOpen}
          onComplete={() => {
            setQuickSaleOpen(false)
            // Global refresh logic if needed
          }}
        />
      </div>
    </WorkspaceProvider>
  )
}
