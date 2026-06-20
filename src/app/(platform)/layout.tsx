// AdoreU — Platform Layout (Server Component)
// Loads session, hydrates WorkspaceProvider, renders shell

import { loadSession } from "@/lib/session"
import { PlatformShell } from "./platform-shell"

export default async function PlatformLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await loadSession()

  return (
    <PlatformShell session={session}>
      {children}
    </PlatformShell>
  )
}
