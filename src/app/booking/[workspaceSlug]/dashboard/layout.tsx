import { requireGuestAuth } from "@/lib/guest-session"
import { getPublicWorkspaceDetailsAction } from "@/domains/scheduling/actions/public-booking.actions"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"

export default async function GuestDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ workspaceSlug: string }>
}) {
  const resolvedParams = await params
  
  // Enforce authentication
  const session = await requireGuestAuth(resolvedParams.workspaceSlug)
  
  const res = await getPublicWorkspaceDetailsAction(resolvedParams.workspaceSlug)
  if (!res.success || !res.data) {
    return notFound()
  }

  return (
    <div className="min-h-screen bg-adu-background flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-adu-surface/80 backdrop-blur-xl border-b border-adu-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href={`/booking/${resolvedParams.workspaceSlug}`} className="text-subtitle1 text-adu-text font-semibold hover:opacity-80 transition-opacity">
            {res.data.name}
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-body text-adu-text-secondary hidden sm:inline-block">
              Hi, {session.customer.fullName.split(' ')[0]}
            </span>
            <Link href={`/booking/${resolvedParams.workspaceSlug}/logout`}>
              <Button variant="ghost" size="icon" className="text-adu-text-secondary hover:text-adu-text">
                <LogOut className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  )
}
