"use client"

// AdoreU — Owner Daily Brief
// Design: Pure prose. No decorative icons. Typography does the work.

import type { OwnerDailyBrief as BriefData } from "@/domains/intelligence/types/owner-intelligence.types"

export function OwnerDailyBrief({ brief }: { brief: BriefData }) {
  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <h2 className="text-[10px] font-bold text-white/25 uppercase tracking-[0.2em]">
        The Daily Brief
      </h2>
      <div className="space-y-5">
        <p className="text-[20px] md:text-[24px] font-light text-white leading-relaxed tracking-tight">
          {brief.theOpen}
        </p>
        <p className="text-[16px] md:text-[18px] font-light text-white/60 leading-relaxed tracking-tight">
          {brief.thePulse}
        </p>
        {brief.theException && (
          <p className="text-[14px] md:text-[16px] font-light text-white/40 leading-relaxed tracking-tight border-l border-white/[0.06] pl-5">
            {brief.theException}
          </p>
        )}
      </div>
    </div>
  )
}
