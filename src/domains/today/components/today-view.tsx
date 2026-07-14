"use client"

// AdoreU — Today View (Staff)
// Design: Daily Brief from a private concierge. Not a dashboard.
// Emotion: Calm, focused, actionable. Typography does the work.
// Rule: Zero cards. Prose on dark canvas. Massive whitespace.

import { useEffect, useState, useMemo } from "react"
import { getTodayOverviewAction, dismissSignalAction, actionOpportunityAction } from "../actions/today.actions"
import type { IntelligenceOverview, Opportunity, Signal } from "@/domains/intelligence/types/intelligence.types"
import { Loader2, ArrowRight } from "lucide-react"
import { ActionButton } from "@/components/ui/action-button"

export function TodayView({ initialData }: { initialData: IntelligenceOverview }) {
  const [data, setData] = useState<IntelligenceOverview>(initialData)
  const [loading, setLoading] = useState(false)

  async function load() {
    // Only used for client-side revalidation after actions now
    const res = await getTodayOverviewAction()
    if (res.success) {
      setData(res.data)
    }
  }

  async function handleDismissSignal(id: string) {
    await dismissSignalAction(id)
    load()
  }

  async function handleActionOpportunity(id: string) {
    await actionOpportunityAction(id)
    load()
  }

  async function handlePriorityAction() {
    if (!data) return
    if (data.priorityType === "signal" && data.priority) {
      await handleDismissSignal(data.priority.id)
    } else if (data.priorityType === "opportunity" && data.priority) {
      await handleActionOpportunity(data.priority.id)
    }
  }

  if (!data) {
      <div className="w-full flex flex-col md:flex-row h-full min-h-full relative overflow-hidden">
        <div className="absolute inset-0 adu-shimmer opacity-30 pointer-events-none z-10" />
        
        {/* Left Col */}
        <div className="w-full md:w-[55%] lg:w-[60%] p-8 md:p-16 border-b md:border-b-0 md:border-r border-adu-border">
           <div className="h-3 w-24 bg-adu-surface-hover rounded-none mb-8" />
           <div className="h-12 w-full max-w-2xl bg-adu-surface-hover rounded-none mb-4" />
           <div className="h-12 w-11/12 max-w-xl bg-adu-surface rounded-none" />
        </div>

        {/* Right Col */}
        <div className="w-full md:w-[45%] lg:w-[40%] flex flex-col">
          <div className="p-8 md:p-12 border-b border-adu-border flex-1">
             <div className="h-3 w-24 bg-adu-surface-hover rounded-none mb-6" />
             <div className="h-8 w-2/3 max-w-sm bg-adu-surface-hover rounded-none mb-4" />
             <div className="h-12 w-40 bg-white/[0.1] rounded-none mt-10" />
          </div>
          <div className="p-8 md:p-12 flex-1">
             <div className="h-3 w-32 bg-adu-surface-hover rounded-none mb-6" />
             <div className="h-4 w-full bg-adu-surface rounded-none mb-3" />
             <div className="h-4 w-full bg-adu-surface rounded-none mb-3" />
          </div>
        </div>
      </div>
  }

  // Determine contextual CTA for the priority
  const priorityCta = useMemo(() => getPriorityCta(data.priority, data.priorityType), [data.priority, data.priorityType])

  // Merge opportunities and signals into a single "on your radar" list (max 5)
  const radarItems = useMemo(() => buildRadarItems(data.opportunities, data.signals), [data.opportunities, data.signals])

  return (
    <div className="w-full flex flex-col min-h-full animate-in fade-in duration-700">
      
      {/* Top Split Section */}
      <div className="w-full flex-1 flex flex-col md:flex-row">
      {/* 1. Left Column: Daily Brief */}
      <div className="w-full md:w-[55%] lg:w-[60%] p-8 md:p-16 border-b md:border-b-0 md:border-r border-adu-border flex flex-col relative overflow-hidden">
        <section className="relative z-10">
          <p className="text-[10px] font-semibold text-adu-text/25 uppercase tracking-[0.2em] mb-8">
            Daily Brief
          </p>
          <p className="text-[28px] md:text-[40px] font-light text-adu-text leading-[1.3] tracking-tight max-w-3xl">
            {data.brief.summaryText}
          </p>
        </section>

        <section className="mt-auto pt-24 flex flex-col w-full relative z-10">
           <div className="flex justify-between items-end mb-6">
             <div className="flex flex-col gap-1">
                <span className="bg-[#eab308] text-adu-text-inverse text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 w-max mb-2">
                  Today
                </span>
                <p className="text-4xl md:text-4xl font-light tracking-tight text-adu-text">
                  +154
                </p>
             </div>
             <p className="text-[11px] uppercase tracking-widest text-adu-text-muted font-semibold mb-2">Bookings</p>
           </div>
           
           <div className="relative w-full h-[180px] border border-adu-border bg-adu-surface">
             {/* Yellow Area Chart Background effect */}
             <div className="absolute inset-0 bg-[#eab308]/5 blur-2xl pointer-events-none" />
             
             <svg viewBox="0 0 400 180" preserveAspectRatio="none" className="w-full h-full absolute inset-0 overflow-visible">
                <defs>
                  <filter id="neon-glow-yellow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur1" />
                    <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur2" />
                    <feMerge>
                      <feMergeNode in="blur1" />
                      <feMergeNode in="blur2" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <linearGradient id="neon-fill-yellow" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#eab308" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#eab308" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                
                {/* Subtle Grid */}
                <path d="M 0 45 L 400 45 M 0 90 L 400 90 M 0 135 L 400 135" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <path d="M 100 0 L 100 180 M 200 0 L 200 180 M 300 0 L 300 180" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                
                {/* Area Fill */}
                <path d="M 0 150 C 40 150, 60 120, 100 130 C 140 140, 180 60, 220 80 C 260 100, 320 50, 360 60 C 380 65, 390 20, 400 30 L 400 180 L 0 180 Z" fill="url(#neon-fill-yellow)" />
                
                {/* Neon Line */}
                <path d="M 0 150 C 40 150, 60 120, 100 130 C 140 140, 180 60, 220 80 C 260 100, 320 50, 360 60 C 380 65, 390 20, 400 30" fill="none" stroke="#eab308" strokeWidth="3" filter="url(#neon-glow-yellow)" strokeLinejoin="round" strokeLinecap="round" />
                
                {/* Dots */}
                <circle cx="0" cy="150" r="4" fill="#eab308" filter="url(#neon-glow-yellow)" />
                <circle cx="400" cy="30" r="4" fill="#eab308" filter="url(#neon-glow-yellow)" />
             </svg>
           </div>
        </section>
      </div>

      {/* Right Column: Focus & Radar */}
      <div className="w-full md:w-[45%] lg:w-[40%] flex flex-col">
        
        {/* 2. Your Focus */}
        <section className="p-8 md:p-12 border-b border-adu-border flex-1">
          {data.priorityType !== "none" && data.priority ? (
            <>
              <p className="text-[10px] font-semibold text-adu-rose/80 uppercase tracking-[0.2em] mb-6">
                Your Focus
              </p>
              <h2 className="text-[22px] md:text-[28px] font-light text-adu-text leading-[1.3] tracking-tight mb-4 max-w-2xl">
                {data.priority.title}
              </h2>
              {data.priority.description && (
                <p className="text-[15px] md:text-[17px] font-light text-adu-text-secondary leading-relaxed mb-10 max-w-2xl">
                  {data.priority.description}
                </p>
              )}
              <ActionButton
                onClick={handlePriorityAction}
                className="text-adu-text-inverse hover:bg-gray-200 font-semibold uppercase tracking-wider transition-colors shadow-none flex items-center w-max"
              >
                {priorityCta}
                <ArrowRight className="w-4 h-4 ml-2 opacity-60" />
              </ActionButton>
            </>
          ) : (
            <>
              <p className="text-[10px] font-semibold text-adu-text/25 uppercase tracking-[0.2em] mb-6">
                Your Focus
              </p>
              <p className="text-[22px] md:text-[26px] font-light text-adu-text-muted leading-[1.3] tracking-tight max-w-2xl">
                Nothing pressing. Enjoy a great day.
              </p>
            </>
          )}
        </section>

        {/* 3. Also on your radar */}
        {radarItems.length > 0 && (
          <section className="p-8 md:p-12 bg-adu-surface flex-1">
            <p className="text-[10px] font-semibold text-adu-text/25 uppercase tracking-[0.2em] mb-8">
              Also on your radar
            </p>
            <div className="space-y-6">
              {radarItems.map((item) => (
                <div
                  key={item.id}
                  className="group flex items-start gap-4 py-1"
                >
                  <div className={`mt-2 w-1 h-1 rounded-none shrink-0 ${ item.kind === "signal" ? "bg-adu-warning/60" : "bg-adu-surface0" }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-light text-adu-text leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                  <ActionButton
                    variant="ghost"
                    onClick={() => item.kind === "signal" ? handleDismissSignal(item.id) : handleActionOpportunity(item.id)}
                    className="opacity-0 group-hover:opacity-100 h-6 px-2 text-[12px] font-medium text-adu-text/30 hover:text-adu-text transition-opacity shrink-0 mt-0.5 rounded-none"
                    successDuration={1000}
                  >
                    {item.kind === "signal" ? "Dismiss" : "Act"}
                  </ActionButton>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
      </div>

      {/* Bottom Metrics Grid */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 border-t border-adu-border bg-adu-background">
        <SparklineCard 
          title="Business Health" 
          value="46 / 100" 
          subtitle="↓ -32 from last week" 
          data={[80, 75, 78, 65, 55, 48, 46]} 
          colorHex="#ef4444" 
        />
        <SparklineCard 
          title="Today's Revenue" 
          value="₹29,100" 
          subtitle="First data point" 
          data={[12000, 15000, 14000, 18000, 22000, 25000, 29100]} 
          colorHex="#3b82f6" 
        />
        <SparklineCard 
          title="Appointments" 
          value="28" 
          subtitle="↑ +600% vs avg" 
          data={[5, 8, 12, 10, 18, 24, 28]} 
          colorHex="#00ffa3" 
        />
      </div>

    </div>
  )
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getPriorityCta(item: Opportunity | Signal | null, type: string): string {
  if (!item) return "Review"
  const title = item.title.toLowerCase()
  if (title.includes("rebook") || title.includes("overdue") || title.includes("lost")) return "Reach Out"
  if (title.includes("upsell") || title.includes("renew") || title.includes("member")) return "Review Membership"
  if (type === "signal") return "Look Into This"
  return "Take Action"
}

interface RadarItem {
  id: string
  kind: "opportunity" | "signal"
  text: string
}

function buildRadarItems(opportunities: Opportunity[], signals: Signal[]): RadarItem[] {
  const items: RadarItem[] = []

  // Add opportunities (skip the first one if it's the priority — handled above)
  opportunities.forEach((opp) => {
    items.push({
      id: opp.id,
      kind: "opportunity",
      text: opp.title + (opp.description ? ` — ${opp.description}` : ""),
    })
  })

  // Add signals
  signals.forEach((sig) => {
    items.push({
      id: sig.id,
      kind: "signal",
      text: sig.title + (sig.description ? ` — ${sig.description}` : ""),
    })
  })

  // Max 5 items
  return items.slice(0, 5)
}

function SparklineCard({ 
  title, 
  value, 
  subtitle, 
  data, 
  colorHex,
}: { 
  title: string, 
  value: string | number, 
  subtitle: string, 
  data: number[], 
  colorHex: string,
}) {
  const width = 100
  const height = 40
  
  const { path, areaPath } = useMemo(() => {
    let pathStr = ""
    let areaPathStr = ""
    if (data.length > 0) {
      const min = Math.min(...data)
      const max = Math.max(...data)
      const range = max - min || 1
      
      const points = data.map((d, i) => {
        const x = (i / (data.length - 1)) * width
        const y = height - ((d - min) / range) * height
        return { x, y }
      })
      
      pathStr = `M ${points[0].x},${points[0].y}`
      for (let i = 0; i < points.length - 1; i++) {
        const curr = points[i]
        const next = points[i + 1]
        const cx = (curr.x + next.x) / 2
        pathStr += ` C ${cx},${curr.y} ${cx},${next.y} ${next.x},${next.y}`
      }
      
      areaPathStr = `${pathStr} L ${width},${height} L 0,${height} Z`
    }
    return { path: pathStr, areaPath: areaPathStr }
  }, [data, width, height])

  const id = useMemo(() => title.replace(/\s+/g, '-').toLowerCase(), [title])

  return (
    <div className="p-6 md:p-8 border-r border-b lg:border-b-0 border-adu-border flex flex-col relative overflow-hidden group">
      {/* Subtle hover gradient */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(circle at top right, ${colorHex}, transparent 70%)` }}
      />
      
      <div className="flex justify-between items-start mb-8 relative z-10">
        <h3 className="text-[12px] font-semibold text-adu-text-muted uppercase tracking-widest">{title}</h3>
      </div>
      
      <div className="mt-auto relative z-10 flex items-end justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-2xl font-medium tracking-tight md:text-4xl font-light text-adu-text">{value}</span>
          <span className="text-[11px] font-medium tracking-wide text-adu-text-secondary">{subtitle}</span>
        </div>
        
        <div className="w-24 h-12 relative">
           <svg viewBox={`0 -5 ${width} ${height + 10}`} preserveAspectRatio="none" className="w-full h-full overflow-visible">
              <defs>
                <filter id={`glow-${id}`} x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <linearGradient id={`fill-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={colorHex} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={colorHex} stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill={`url(#fill-${id})`} />
              <path 
                d={path} 
                fill="none" 
                stroke={colorHex} 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                filter={`url(#glow-${id})`} 
              />
              {/* Endpoint Dot */}
              {data.length > 0 && (
                <circle cx={width} cy={height - ((data[data.length - 1] - Math.min(...data)) / (Math.max(...data) - Math.min(...data) || 1)) * height} r="3" fill="#fff" stroke={colorHex} strokeWidth="1" filter={`url(#glow-${id})`} />
              )}
           </svg>
        </div>
      </div>
    </div>
  )
}

