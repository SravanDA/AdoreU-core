"use client"

// AdoreU — Linear-Grade Today Briefing
// Morning briefing, daily focus item, and instant triage.

import { motion } from "framer-motion"
import { GlassCard } from "../signature/glass-card"
import { staggerContainer, fadeUp, slideUp } from "../signature/motion"
import type { MissionData, OneThingAction } from "../../types/owner-today.types"
import { cn } from "@/lib/utils"
import { ArrowUpRight, MessageSquare, Phone } from "lucide-react"

interface TodayBriefingProps {
  mission: MissionData
  className?: string
}

export function TodayBriefing({ mission, className }: TodayBriefingProps) {
  const { greeting, dayArcNarrative, oneThing, brief } = mission

  return (
    <motion.section
      className={cn("w-full py-6 md:py-8", className)}
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {/* Greeting */}
      <motion.h1
        className="text-[24px] md:text-[28px] font-medium tracking-tight text-white mb-1.5"
        variants={fadeUp}
      >
        {greeting}
      </motion.h1>

      {/* Day Arc Narrative */}
      <motion.p
        className="text-[14px] text-zinc-400 leading-normal mb-6 max-w-2xl"
        variants={fadeUp}
      >
        {dayArcNarrative}
      </motion.p>

      {/* Primary Action Card or Brief */}
      {oneThing ? (
        <motion.div variants={slideUp}>
          <OneThingCard action={oneThing} />
        </motion.div>
      ) : brief ? (
        <motion.div variants={fadeUp}>
          <GlassCard className="p-3.5 max-w-lg" hoverable={false}>
            <div className="flex items-center gap-2.5">
              <span className="text-[13px] text-zinc-300">{brief}</span>
            </div>
          </GlassCard>
        </motion.div>
      ) : null}
    </motion.section>
  )
}

function OneThingCard({ action }: { action: OneThingAction }) {
  const handleCta = () => {
    if (action.primaryCta.type === "whatsapp" && action.preparedExecution.whatsapp) {
      const { phone, message } = action.preparedExecution.whatsapp
      window.open(`https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`, "_blank")
    } else if (action.primaryCta.type === "call" && action.primaryCta.phone) {
      window.open(`tel:${action.primaryCta.phone}`, "_self")
    }
  }

  return (
    <GlassCard className="p-5 md:p-6 max-w-2xl" elevated>
      {/* Badge / Priority */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-300">
          Priority Focus
        </span>
        <span className="text-[11px] font-mono text-zinc-400">
          {action.impact.effortMinutes}m estimated
        </span>
      </div>

      {/* Headline */}
      <h2 className="text-[16px] font-medium text-white tracking-tight mb-1.5">
        {action.headline}
      </h2>

      {/* Context */}
      <p className="text-[13px] text-zinc-400 mb-4 leading-normal">
        {action.context}
      </p>

      {/* Metrics Row */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#181920] border border-[#272832] text-zinc-300">
          Annual: ₹{action.impact.customerAnnualRevenue.toLocaleString("en-IN")}
        </span>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#181920] border border-[#272832] text-zinc-300">
          {action.impact.effortMinutes} min effort
        </span>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#181920] border border-[#272832] text-zinc-300">
          {action.impact.confidencePercent}% confidence
        </span>
      </div>

      {/* CTAs */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={handleCta}
          className="px-3 py-1.5 rounded bg-white text-black hover:bg-zinc-200 text-[12px] font-medium transition-colors flex items-center gap-1.5"
        >
          {action.primaryCta.type === "whatsapp" ? <MessageSquare className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
          <span>{action.primaryCta.label}</span>
          <ArrowUpRight className="w-3 h-3 text-zinc-600" />
        </button>

        {action.snoozeable && (
          <button
            onClick={() => {}}
            className="px-3 py-1.5 rounded bg-[#16171d] hover:bg-[#1f2028] text-zinc-400 hover:text-zinc-200 text-[12px] font-medium border border-[#272832] transition-colors"
          >
            Snooze for 1h
          </button>
        )}
      </div>
    </GlassCard>
  )
}
