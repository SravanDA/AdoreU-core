"use client"

// AdoreU — Linear-Grade VIP & Milestone Guests
// Guest preferences, birthday/anniversary milestones, and special notes for today's visits.

import { useState } from "react"
import { GlassCard } from "../signature/glass-card"
import type { MomentsData, MomentPerson } from "../../types/owner-today.types"
import { cn } from "@/lib/utils"
import { Star, Cake, Sparkles, Gift, Check, MessageSquare, User } from "lucide-react"

interface GuestDelightRadarProps {
  moments: MomentsData | null
  className?: string
}

export function GuestDelightRadar({ moments, className }: GuestDelightRadarProps) {
  const [confirmedIds, setConfirmedIds] = useState<Set<string>>(new Set())

  const people = moments?.people ?? []

  const handleConfirmAction = (id: string) => {
    setConfirmedIds((prev) => new Set(prev).add(id))
  }

  if (people.length === 0) {
    return (
      <div className={cn("w-full flex items-center justify-between p-3.5 rounded-lg bg-[#0e1014] border border-[#1f2026] text-[12px]", className)}>
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded bg-[#16171d] border border-[#272832] flex items-center justify-center text-zinc-400">
            <Star className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-medium text-zinc-200 block text-[13px]">VIP & Milestone Guests</span>
            <span className="text-[11px] text-zinc-400">No birthdays, anniversaries, or VIP guest visits scheduled today.</span>
          </div>
        </div>
        <span className="text-[11px] font-mono text-zinc-500 hidden sm:inline">0 milestones</span>
      </div>
    )
  }

  return (
    <section className={cn("w-full flex flex-col gap-2.5", className)}>
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-zinc-400" />
          <h2 className="text-[13px] font-medium tracking-tight text-zinc-200">
            VIP & Milestone Guests
          </h2>
        </div>
        <span className="text-[11px] font-mono text-zinc-400">
          {people.length} {people.length === 1 ? "guest" : "guests"} today
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {people.map((person) => {
          const isDone = confirmedIds.has(person.id) || person.isConfirmed
          const initials = person.personName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)

          const isVip = person.type === "vip"
          const isBday = person.type === "birthday"
          const isAnniversary = person.type === "anniversary"
          const isFirstTimer = person.type === "first_timer"

          return (
            <GlassCard
              key={person.id}
              className={cn(
                "p-4 flex flex-col justify-between transition-opacity min-h-[130px]",
                isDone && "opacity-60"
              )}
              hoverable
            >
              {/* Header: Name + Badge */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-6 h-6 rounded-full bg-[#181920] border border-[#272832] flex items-center justify-center text-[10px] font-medium text-zinc-300 shrink-0">
                      {initials}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] font-medium text-white truncate">{person.personName}</span>
                      <span className="text-[11px] text-zinc-400 font-mono">
                        {person.time ? `At ${person.time}` : "Today"}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isVip && (
                      <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300">
                        <Star className="w-2.5 h-2.5 fill-amber-400" /> VIP
                      </span>
                    )}
                    {isBday && (
                      <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-pink-500/10 border border-pink-500/20 text-pink-300">
                        <Cake className="w-2.5 h-2.5" /> Birthday
                      </span>
                    )}
                    {isAnniversary && (
                      <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-violet-500/10 border border-violet-500/20 text-violet-300">
                        <Gift className="w-2.5 h-2.5" /> Anniversary
                      </span>
                    )}
                    {isFirstTimer && (
                      <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                        <Sparkles className="w-2.5 h-2.5" /> First Visit
                      </span>
                    )}
                  </div>
                </div>

                {/* Preference / Note */}
                <p className="text-[12px] text-zinc-400 leading-normal mb-3">
                  {(person as any).gesture || person.detail || "Special VIP touchpoint prepared for today's appointment."}
                </p>
              </div>

              {/* Action Footer */}
              <div className="pt-2.5 border-t border-[#1e2026] flex items-center justify-between">
                <span className="text-[11px] font-mono text-zinc-400">
                  {isDone ? "✓ Note checked" : "Staff briefed"}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleConfirmAction(person.id)}
                    className={cn(
                      "px-2 py-1 rounded text-[11px] font-medium transition-colors flex items-center gap-1",
                      isDone
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-[#16171d] hover:bg-[#1f2028] text-zinc-300 border border-[#272832]"
                    )}
                  >
                    <Check className="w-3 h-3" />
                    <span>{isDone ? "Ready" : "Mark Ready"}</span>
                  </button>

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Hi ${person.personName.split(" ")[0]}! We look forward to welcoming you today at AdoreU!`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 rounded bg-[#16171d] hover:bg-[#1f2028] text-zinc-400 hover:text-zinc-200 border border-[#272832] transition-colors"
                    title="Send welcome message"
                  >
                    <MessageSquare className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </GlassCard>
          )
        })}
      </div>
    </section>
  )
}
