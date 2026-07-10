"use client"

/**
 * AdoreU — Hospitality Loading Experience System
 *
 * Philosophy:
 *   Never remind the user that software is loading.
 *   Always communicate that AdoreU is preparing the business.
 *
 * Three Categories:
 *   1. Page Navigation  → HospitalityLoadingOverlay
 *   2. Local refresh    → lightweight skeletons (preserved separately)
 *   3. Instant <300ms  → render immediately, no state
 */

import { useState, useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"

// ─────────────────────────────────────────────
// MESSAGE REGISTRY
// ─────────────────────────────────────────────

export const PREPARATION_MESSAGES: Record<string, string[]> = {
  today: [
    "Preparing today's business.",
    "Reviewing today's schedule.",
    "Checking guest memories.",
    "Finding today's opportunities.",
    "Reviewing team availability.",
    "Preparing revenue insights.",
    "Checking inventory health.",
    "Preparing customer relationships.",
  ],
  schedule: [
    "Preparing the floor.",
    "Reviewing today's appointments.",
    "Checking staff availability.",
    "Preparing team schedule.",
    "Reviewing booking requests.",
    "Checking service timing.",
  ],
  business: [
    "Reviewing memberships.",
    "Preparing package details.",
    "Checking inventory health.",
    "Reviewing service performance.",
    "Preparing business insights.",
    "Checking pricing and offers.",
  ],
  relationships: [
    "Preparing customer relationships.",
    "Reviewing guest memories.",
    "Checking client history.",
    "Preparing relationship insights.",
    "Reviewing loyalty status.",
    "Checking guest preferences.",
  ],
  reports: [
    "Reviewing yesterday's performance.",
    "Preparing revenue insights.",
    "Checking appointment trends.",
    "Preparing team performance data.",
    "Reviewing booking patterns.",
    "Preparing financial overview.",
  ],
  team: [
    "Preparing your team.",
    "Reviewing Team Member schedules.",
    "Checking team performance.",
    "Preparing shift overview.",
    "Reviewing timesheets.",
  ],
  default: [
    "Preparing your workspace.",
    "Reviewing today's business.",
    "Checking guest memories.",
    "Preparing insights.",
    "Reviewing opportunities.",
  ],
}

export const HOSPITALITY_INSIGHTS = [
  "Businesses with consistent rebooking usually grow faster.",
  "Small schedule gaps quietly reduce revenue.",
  "VIP guests value recognition more than discounts.",
  "Returning guests often appreciate familiar recommendations.",
  "Prepared teams create better guest experiences.",
  "Great hospitality begins before the guest arrives.",
  "A loyal guest is worth far more than a new one.",
  "Consistency builds trust more than perfection.",
]

export function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return "Good morning."
  if (h < 17) return "Good afternoon."
  return "Good evening."
}

// ─────────────────────────────────────────────
// HOOK: usePreparationMessages
// ─────────────────────────────────────────────

export function usePreparationMessages(page: keyof typeof PREPARATION_MESSAGES = "default") {
  const messages = PREPARATION_MESSAGES[page] || PREPARATION_MESSAGES.default
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setIndex(i => (i + 1) % messages.length)
        setVisible(true)
      }, 400)
    }, 1800)
    return () => clearInterval(interval)
  }, [messages.length])

  return { message: messages[index], visible }
}

// ─────────────────────────────────────────────
// COMPONENT: HospitalityLoadingOverlay
// ─────────────────────────────────────────────

interface HospitalityOverlayProps {
  page?: keyof typeof PREPARATION_MESSAGES
  greeting?: boolean
}

export function HospitalityLoadingOverlay({ page = "default", greeting = true }: HospitalityOverlayProps) {
  const { message, visible } = usePreparationMessages(page)
  const [insightIndex] = useState(() => Math.floor(Math.random() * HOSPITALITY_INSIGHTS.length))
  const [elapsed, setElapsed] = useState(0)
  const [showInsight, setShowInsight] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setElapsed(e => e + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (elapsed >= 2) setShowInsight(true)
  }, [elapsed])

  return (
    <div
      className="absolute inset-0 z-50 bg-black flex items-center justify-center"
      role="status"
      aria-live="polite"
      aria-label="Preparing your workspace"
    >
      {/* Removed radial vignette to maintain pure flat aesthetic */}

      <div className="relative flex flex-col items-center gap-7 max-w-xs text-center px-8">
        {/* Greeting */}
        {greeting && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-white text-[22px] font-semibold tracking-tight"
          >
            {getGreeting()}
          </motion.p>
        )}

        {/* Rotating preparation message */}
        <div className="h-6 flex items-center justify-center overflow-hidden w-full">
          <AnimatePresence mode="wait">
            {visible && (
              <motion.p
                key={message}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
                className="text-white/40 text-[14px] font-normal tracking-wide"
              >
                {message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Three calm breathing dots — no bounce, pure opacity pulse */}
        <div className="flex items-center gap-2" aria-hidden="true">
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              className="w-1 h-1 rounded-full bg-[#FFFB56]/25"
              animate={{ opacity: [0.15, 0.7, 0.15] }}
              transition={{
                duration: 2.2,
                delay: i * 0.45,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        {/* Hospitality insight — appears after 2s */}
        <AnimatePresence>
          {showInsight && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
              className="text-white/18 text-[12px] font-normal leading-relaxed tracking-wide"
            >
              {HOSPITALITY_INSIGHTS[insightIndex]}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Reassurance after 4s */}
        <AnimatePresence>
          {elapsed >= 4 && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="text-white/20 text-[11px] tracking-[0.15em] uppercase font-light"
            >
              Almost ready.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// COMPONENT: PreparedContent
// Animates children in once ready
// ─────────────────────────────────────────────

interface PreparedContentProps {
  children: React.ReactNode
  delay?: number
  className?: string
}

export function PreparedContent({ children, delay = 0, className }: PreparedContentProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.25, 0.1, 0.25, 1],
      }}
    >
      {children}
    </motion.div>
  )
}

// ─────────────────────────────────────────────
// COMPONENT: InlinePreparation
// For local, component-level loading states
// that need hospitality language, not spinners
// ─────────────────────────────────────────────

interface InlinePreparationProps {
  message?: string
  className?: string
}

export function InlinePreparation({ message = "Preparing...", className }: InlinePreparationProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(v => !v)
    }, 1200)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className={`flex items-center gap-3 ${className || ""}`} role="status" aria-label={message}>
      <div className="flex items-center gap-1" aria-hidden="true">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="w-0.5 h-0.5 rounded-full bg-white/30"
            animate={{ opacity: [0.2, 0.7, 0.2] }}
            transition={{
              duration: 1.8,
              delay: i * 0.3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      <AnimatePresence mode="wait">
        {visible && (
          <motion.span
            key="msg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="text-[12px] text-white/30 tracking-wide"
          >
            {message}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}
