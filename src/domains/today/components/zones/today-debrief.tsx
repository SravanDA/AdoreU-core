"use client"

// AdoreU — Linear-Grade Today Debrief
// End-of-day summary, realized revenue, pending checkouts, and next-day preview.

import { motion } from "framer-motion"
import { GlassCard } from "../signature/glass-card"
import { RevenueOrb } from "../signature/revenue-orb"
import { staggerContainer, fadeUp } from "../signature/motion"
import type { MissionData, PulseData } from "../../types/owner-today.types"
import { cn } from "@/lib/utils"
import { CheckCircle2, ArrowRight, Calendar, AlertCircle } from "lucide-react"
import Link from "next/link"

interface TodayDebriefProps {
  mission: MissionData
  pulse: PulseData
  className?: string
}

export function TodayDebrief({ mission, pulse, className }: TodayDebriefProps) {
  const { greeting, pendingCheckouts, tomorrowSummary } = mission
  const { revenueEarned, scheduleServed, scheduleTotal, capacityRemaining } = pulse
  const dailyTarget = revenueEarned + capacityRemaining

  return (
    <motion.section
      className={cn("w-full py-6 md:py-8 flex flex-col gap-6", className)}
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {/* Header */}
      <motion.div variants={fadeUp} className="flex flex-col gap-1">
        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
          End of Day Wrap
        </span>
        <h1 className="text-[24px] md:text-[28px] font-medium tracking-tight text-white">
          {greeting} — Day Debrief
        </h1>
        <p className="text-[13px] text-zinc-400">
          {scheduleServed} of {scheduleTotal} appointments completed today.
        </p>
      </motion.div>

      {/* Main Grid: Revenue Hero + Side Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Revenue Hero Card (7 cols) */}
        <motion.div variants={fadeUp} className="lg:col-span-7 flex">
          <GlassCard className="p-6 md:p-8 w-full flex flex-col items-center justify-center text-center relative overflow-hidden" elevated>
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-6">
              Total Revenue Realized
            </span>

            <RevenueOrb
              earned={revenueEarned}
              target={dailyTarget}
              size="lg"
              narrative={`₹${revenueEarned.toLocaleString("en-IN")} collected across ${scheduleServed} finished services`}
            />

            <div className="grid grid-cols-2 gap-4 w-full max-w-sm mt-8 pt-6 border-t border-[#1e2026]">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">Completion Rate</span>
                <span className="text-[18px] font-semibold text-white font-mono mt-0.5">
                  {scheduleTotal > 0 ? Math.round((scheduleServed / scheduleTotal) * 100) : 100}%
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">Avg Ticket</span>
                <span className="text-[18px] font-semibold text-white font-mono mt-0.5">
                  ₹{scheduleServed > 0 ? Math.round(revenueEarned / scheduleServed).toLocaleString("en-IN") : "0"}
                </span>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Side Stack (5 cols): Pending Checkouts & Tomorrow */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Pending Checkouts Card */}
          <motion.div variants={fadeUp} className="flex-1">
            <GlassCard className="p-5 h-full flex flex-col justify-between" hoverable={false}>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className={cn(
                      "w-4 h-4",
                      pendingCheckouts.length > 0 ? "text-amber-400" : "text-muted-foreground"
                    )} />
                    <h3 className="text-[13px] font-medium text-foreground">Pending Checkouts</h3>
                  </div>
                  {pendingCheckouts.length > 0 ? (
                    <span className="text-[11px] font-mono font-medium text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                      {pendingCheckouts.length} pending
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      All settled
                    </span>
                  )}
                </div>

                {pendingCheckouts.length === 0 ? (
                  <div className="py-4 flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>All invoices for today have been finalized and settled.</span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 my-2">
                    {pendingCheckouts.map((checkout) => (
                      <div
                        key={checkout.invoiceId}
                        className="flex items-center justify-between p-2.5 rounded bg-[#14151b] border border-[#20212a]"
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-medium text-zinc-200 truncate">{checkout.customerName}</span>
                          <span className="text-[11px] text-zinc-400 font-mono">
                            ₹{checkout.amount.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <Link
                          href={`/invoices/${checkout.invoiceId}`}
                          className="px-2.5 py-1 rounded bg-[#181920] hover:bg-[#20212b] text-[11px] font-medium text-zinc-300 hover:text-white border border-[#272832] transition-colors"
                        >
                          Checkout
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {pendingCheckouts.length > 1 && (
                <div className="pt-3 border-t border-[#1e2026] mt-auto">
                  <Link
                    href="/invoices"
                    className="text-[12px] text-zinc-300 hover:text-white font-medium flex items-center gap-1 transition-colors"
                  >
                    View all invoices <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </GlassCard>
          </motion.div>

          {/* Tomorrow Preview Card */}
          <motion.div variants={fadeUp} className="flex-1">
            <GlassCard className="p-5 h-full flex flex-col justify-between" hoverable={false}>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-zinc-400" />
                    <h3 className="text-[13px] font-medium text-zinc-200">Tomorrow&apos;s Outlook</h3>
                  </div>
                  <span className="text-[10px] font-mono uppercase text-zinc-400 bg-[#181920] border border-[#272832] px-2 py-0.5 rounded">
                    Preview
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 my-2">
                  <div className="p-3 rounded bg-[#14151b] border border-[#20212a] flex flex-col">
                    <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">Booked</span>
                    <span className="text-[20px] font-semibold text-white font-mono mt-0.5">
                      {tomorrowSummary?.appointmentCount ?? 0}
                    </span>
                    <span className="text-[11px] text-zinc-400">appointments</span>
                  </div>
                  <div className="p-3 rounded bg-[#14151b] border border-[#20212a] flex flex-col">
                    <span className="text-[10px] text-amber-400 font-mono uppercase tracking-wider">VIPs Arriving</span>
                    <span className="text-[20px] font-semibold text-amber-300 font-mono mt-0.5">
                      {tomorrowSummary?.vipCount ?? 0}
                    </span>
                    <span className="text-[11px] text-zinc-400">priority clients</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1e2026] mt-auto">
                <Link
                  href="/calendar"
                  className="text-[12px] text-zinc-300 hover:text-white font-medium flex items-center gap-1 transition-colors"
                >
                  Open Tomorrow&apos;s Calendar <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </motion.section>
  )
}
