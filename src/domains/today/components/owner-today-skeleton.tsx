"use client"

// AdoreU — Today Nerve Center Skeleton
// Elegant frosted glass loading placeholder matching the redesigned cockpit.

export function OwnerTodaySkeleton() {
  return (
    <main
      className="relative w-full min-h-screen text-foreground font-sans antialiased overflow-hidden"
      aria-label="Loading Today..."
    >
      {/* Ambient background mesh placeholder */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-background/95 to-background" />

      {/* Sticky Bar Skeleton */}
      <div className="w-full h-14 border-b border-foreground/[0.04] bg-foreground/[0.01] backdrop-blur-md">
        <div className="w-full max-w-[1400px] mx-auto px-4 md:px-8 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-24 h-5 rounded-lg bg-foreground/[0.06] animate-pulse" />
            <div className="w-16 h-4 rounded-full bg-foreground/[0.04] animate-pulse" />
          </div>
          <div className="w-36 h-4 rounded-lg bg-foreground/[0.04] animate-pulse hidden md:block" />
        </div>
      </div>

      <div className="w-full max-w-[1400px] mx-auto px-4 py-8 md:px-8 space-y-8">
        {/* Header Briefing skeleton */}
        <div className="space-y-2.5">
          <div className="w-28 h-3.5 rounded bg-foreground/[0.05] animate-pulse" />
          <div className="w-80 h-9 rounded-xl bg-foreground/[0.08] animate-pulse" />
          <div className="w-96 h-4 rounded-lg bg-foreground/[0.04] animate-pulse" />
        </div>

        {/* KPI / Metric row skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-foreground/[0.02] border border-foreground/[0.05] p-5 flex flex-col justify-between"
            >
              <div className="w-20 h-3 rounded bg-foreground/[0.06] animate-pulse" />
              <div className="w-28 h-7 rounded-lg bg-foreground/[0.08] animate-pulse" />
              <div className="w-32 h-3 rounded bg-foreground/[0.04] animate-pulse" />
            </div>
          ))}
        </div>

        {/* Hero Card skeleton (The Floor / Mission) */}
        <div className="h-72 rounded-3xl bg-foreground/[0.02] border border-foreground/[0.05] p-6 animate-pulse" />

        {/* Secondary Grid skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 rounded-3xl bg-foreground/[0.02] border border-foreground/[0.05] p-6 animate-pulse" />
          <div className="h-64 rounded-3xl bg-foreground/[0.02] border border-foreground/[0.05] p-6 animate-pulse" />
        </div>
      </div>
    </main>
  )
}
