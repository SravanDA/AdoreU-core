// AdoreU — Moment of Magic
// V2: Strict Grid Architecture

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import Link from "next/link"
import { redirect } from "next/navigation"

function getFocusAndImpact(goal: string, type: string) {
  if (goal === "Better Retention") return { focus: "Relationship Intelligence", impact: "More repeat visits and stronger guest loyalty" }
  if (goal === "More Bookings") return { focus: "Journey Optimization", impact: "Higher booking volume and minimized gaps" }
  if (goal === "More Revenue") return { focus: "Commercial Maximization", impact: "Higher lifetime value and immediate upsells" }
  if (goal === "Better Team Performance") return { focus: "Operational Coaching", impact: "Stronger team utilization and happier professionals" }
  if (goal === "Better Operations") return { focus: "Frictionless Delivery", impact: "Zero mistakes and perfectly executed services" }
  if (goal === "Expansion") return { focus: "Scale Readiness", impact: "Standardized excellence across all future locations" }
  return { focus: `${type} Orchestration`, impact: "Smoother daily operations and happier guests" }
}

export default async function MagicMomentPage() {
  const session = await loadSession()

  const profile = await db.workspaceSetupProfile.findUnique({
    where: { workspaceId: session.workspace.id }
  })

  if (!profile) {
    redirect("/onboarding/discovery")
  }

  const primaryGoals = JSON.parse(profile.primaryGoals as string) as string[]
  const primaryGoal = primaryGoals[0] || "Better Operations"
  const { focus, impact } = getFocusAndImpact(primaryGoal, profile.businessType)

  return (
    <div className="min-h-screen bg-adu-background flex justify-center selection:bg-adu-surface0">
      <div className="w-full max-w-[600px] border-l border-r border-adu-border min-h-screen flex flex-col justify-center px-12 lg:px-16 relative">
        
        <div className="mb-16">
          <h1 className="text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-4">
            Initialization Complete
          </h1>
          <h2 className="text-3xl text-adu-text font-light tracking-tight mb-2" style={{ textWrap: "balance" }}>
            Welcome to AdoreU.
          </h2>
          <p className="text-body text-adu-text-muted tracking-wide">
            We've fully prepared your workspace infrastructure.
          </p>
        </div>

        <div className="border border-adu-border bg-adu-surface p-8 lg:p-10 text-left mb-16 grid grid-cols-2 gap-8">
          
          <div>
            <p className="text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-2">Business Type</p>
            <p className="text-caption text-adu-text font-light">{profile.businessType}</p>
          </div>
          
          <div>
            <p className="text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-2">Growth Stage</p>
            <p className="text-caption text-adu-text font-light">{profile.maturity}</p>
          </div>

          <div className="col-span-2 pt-6 border-t border-adu-border">
            <p className="text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-2">Primary Goal</p>
            <p className="text-body text-adu-text font-medium">{primaryGoal}</p>
          </div>

          <div className="col-span-2">
            <p className="text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-2">Suggested Focus</p>
            <p className="text-body text-adu-periwinkle/90 font-medium">{focus}</p>
          </div>

          <div className="col-span-2 pt-6 border-t border-adu-border">
            <p className="text-micro uppercase tracking-widest font-semibold text-adu-text/30 mb-2">Expected Impact</p>
            <p className="text-caption text-adu-text-secondary leading-relaxed font-light">{impact}</p>
          </div>

        </div>

        <Link 
          href="/today"
          className="block w-full text-center py-4 text-micro uppercase tracking-widest font-semibold text-adu-background bg-adu-neon text-white border-transparent hover:opacity-90 transition-colors"
        >
          Enter AdoreU
        </Link>
        
      </div>
    </div>
  )
}
