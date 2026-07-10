"use client"

import { ReactNode } from 'react'

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  // Lenis smooth scroll was disabled for this application.
  // AdoreU uses an OS-like h-screen layout with internal scrolling panes.
  // Root-level scroll hijacking breaks overflow-auto in nested containers.
  return <>{children}</>
}
