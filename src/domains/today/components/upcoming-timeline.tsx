// AdoreU — Upcoming Timeline
// Horizontal strip of today's next appointments.
// Each card: time, avatar, name, service. Human, not tabular.

import type { UpcomingAppointment } from "@/domains/intelligence/types/owner-intelligence.types"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

interface UpcomingTimelineProps {
  appointments: UpcomingAppointment[]
}

const VIP_COLORS = [
  "bg-adu-periwinkle/20 text-adu-periwinkle",
  "bg-adu-mint/20 text-adu-mint",
  "bg-adu-rose/20 text-adu-rose",
  "bg-adu-sky/20 text-adu-sky",
  "bg-adu-lavender/20 text-adu-lavender",
]

function avatarColor(name: string): string {
  const idx = name.charCodeAt(0) % VIP_COLORS.length
  return VIP_COLORS[idx]
}

export function UpcomingTimeline({ appointments }: UpcomingTimelineProps) {
  return (
    <div className="bg-transparent flex flex-col md:flex-row">
      {/* Header */}
      <div className="w-full md:w-[200px] p-6 border-b md:border-b-0 md:border-r border-white/[0.08] shrink-0 bg-white/[0.02] flex flex-col justify-between">
        <span className="text-[10px] text-adu-text-secondary uppercase tracking-widest font-bold">What&apos;s Coming Up</span>
        <Link
          href="/schedule"
          className="flex items-center gap-1.5 text-[11px] text-adu-sky hover:text-white transition-colors mt-4 md:mt-0"
        >
          View full schedule
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Timeline Strip */}
      {appointments.length === 0 ? (
        <div className="p-8 flex-1">
          <p className="text-[13px] text-adu-text-muted">No upcoming appointments today.</p>
        </div>
      ) : (
        <div className="flex flex-1 items-stretch divide-x divide-white/[0.08] overflow-x-auto">
          {appointments.map((appt) => {
            const colorClass = avatarColor(appt.customerName)
            return (
              <div
                key={appt.id}
                className="flex-1 min-w-[200px] max-w-[260px] p-8 shrink-0 hover:bg-white/[0.02] transition-colors"
              >
                {/* Time */}
                <p className="text-[13px] font-semibold text-adu-sky mb-3">
                  {appt.timeLabel}
                </p>

                {/* Avatar + Name */}
                <div className="flex items-center gap-2.5 mb-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 ${colorClass}`}
                  >
                    {appt.customerInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[13px] font-medium text-white truncate">
                        {appt.customerName}
                      </p>
                      {appt.isVip && (
                        <span className="shrink-0 text-[8px] font-bold tracking-wider uppercase text-adu-periwinkle bg-adu-periwinkle/15 px-1 py-0.5 rounded-none">
                          VIP
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Service */}
                <p className="text-[11px] text-adu-text-muted truncate">
                  {appt.serviceName}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function UpcomingTimelineSkeleton() {
  return (
    <div className="bg-transparent flex flex-col md:flex-row relative overflow-hidden">
      {/* Header */}
      <div className="w-full md:w-[200px] p-6 border-b md:border-b-0 md:border-r border-white/[0.08] shrink-0 bg-white/[0.02] flex flex-col justify-between">
        <div className="h-2 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* Appointment columns */}
      <div className="flex flex-1 divide-x divide-white/[0.08] overflow-hidden">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex-1 min-w-[200px] p-8">
            {/* Time label */}
            <div className="h-3 w-14 bg-transparent border border-white/[0.06] adu-shimmer rounded-none mb-3" />
            {/* Avatar + name row */}
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-full bg-transparent border border-white/[0.06] adu-shimmer shrink-0" />
              <div className="h-3 w-20 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
            </div>
            {/* Service name */}
            <div className="h-2 w-16 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>
        ))}
      </div>
    </div>
  )
}

