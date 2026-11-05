// AdoreU — Platform Layout (Server Component)
// Loads session, hydrates WorkspaceProvider, renders shell

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { PlatformShell } from "./platform-shell"
import { CatalogProvider } from "@/lib/catalog-context"

export default async function PlatformLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await loadSession()
  try {
    const workspace = await db.workspace.findUnique({ where: { id: session.workspace.id } })
    if (workspace?.onboardingStage === "setup") {
      // If setup, route them to the start of the wizard
      redirect("/onboarding/discovery")
    }
  } catch (err: any) {
    if (err?.digest?.startsWith("NEXT_REDIRECT") || err?.message === "NEXT_REDIRECT") {
      throw err;
    }
    console.warn("[PlatformLayout] Onboarding check bypassed:", err)
  }

  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-adu-neon text-white border-transparent focus:text-adu-text-inverse focus:px-4 focus:py-2 focus:text-sm focus:font-medium">
        Skip to main content
      </a>
      <CatalogProvider>
        <PlatformShell session={session}>
          {children}
        </PlatformShell>
      </CatalogProvider>
    </>
  )
}
