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

import { useState, useEffect, useRef } from "react"
import { gsap } from "gsap"
import { luxuryDuration, luxuryEase } from "@/lib/motion"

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
  // Use deterministic initial state for SSR hydration
  const [insightIndex, setInsightIndex] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [showInsight, setShowInsight] = useState(false)

  const greetingRef = useRef<HTMLParagraphElement>(null)
  const messageRef = useRef<HTMLParagraphElement>(null)
  const dotsRef = useRef<HTMLDivElement>(null)
  const insightRef = useRef<HTMLParagraphElement>(null)
  const reassureRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    setInsightIndex(Math.floor(Math.random() * HOSPITALITY_INSIGHTS.length))
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setElapsed(e => e + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (elapsed >= 2) setShowInsight(true)
  }, [elapsed])

  useEffect(() => {
    if (greeting && greetingRef.current) {
      gsap.fromTo(greetingRef.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" })
    }
  }, [greeting])

  useEffect(() => {
    if (messageRef.current) {
      if (visible) {
        gsap.fromTo(messageRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" })
      } else {
        gsap.to(messageRef.current, { opacity: 0, y: -8, duration: 0.35, ease: "power2.in" })
      }
    }
  }, [message, visible])

  useEffect(() => {
    if (dotsRef.current) {
      const dots = dotsRef.current.children
      for (let i = 0; i < dots.length; i++) {
        gsap.to(dots[i], {
          opacity: 0.7,
          duration: 1.1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.45
        })
      }
    }
  }, [])

  useEffect(() => {
    if (showInsight && insightRef.current) {
      gsap.fromTo(insightRef.current, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out" })
    }
  }, [showInsight])

  useEffect(() => {
    if (elapsed >= 4 && reassureRef.current) {
      gsap.fromTo(reassureRef.current, { opacity: 0 }, { opacity: 1, duration: 0.8 })
    }
  }, [elapsed])

  return (
    <div
      className="absolute inset-0 z-50 bg-adu-background flex items-center justify-center"
      role="status"
      aria-live="polite"
      aria-label="Preparing your workspace"
    >
      <div className="relative flex flex-col items-center gap-7 max-w-xs text-center px-8">
        {/* Greeting */}
        {greeting && (
          <p
            ref={greetingRef}
            style={{ opacity: 0 }}
            className="text-adu-text text-[22px] font-semibold tracking-tight"
          >
            {getGreeting()}
          </p>
        )}

        {/* Rotating preparation message */}
        <div className="h-6 flex items-center justify-center overflow-hidden w-full relative">
          <p
            ref={messageRef}
            style={{ opacity: 0, position: "absolute" }}
            className="text-adu-text-muted text-[14px] font-normal tracking-wide"
          >
            {message}
          </p>
        </div>

        {/* Three calm breathing dots */}
        <div ref={dotsRef} className="flex items-center gap-2" aria-hidden="true">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-1 h-1 rounded-full bg-[#FFFB56]/25"
              style={{ opacity: 0.15 }}
            />
          ))}
        </div>

        {/* Hospitality insight */}
        {showInsight && (
          <p
            ref={insightRef}
            style={{ opacity: 0 }}
            className="text-adu-text/18 text-[12px] font-normal leading-relaxed tracking-wide"
          >
            {HOSPITALITY_INSIGHTS[insightIndex]}
          </p>
        )}

        {/* Reassurance after 4s */}
        {elapsed >= 4 && (
          <p
            ref={reassureRef}
            style={{ opacity: 0 }}
            className="text-adu-text/20 text-[11px] tracking-[0.15em] uppercase font-light"
          >
            Almost ready.
          </p>
        )}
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
  const ref = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(ref.current, { opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.5, delay, ease: "power2.out", overwrite: true })
    }
  }, [delay])

  return (
    <div
      ref={ref}
      className={className}
      style={{ opacity: 0 }}
    >
      {children}
    </div>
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
  const dotsRef = useRef<HTMLDivElement>(null)
  const msgRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(v => !v)
    }, 1200)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (dotsRef.current) {
      const dots = dotsRef.current.children
      for (let i = 0; i < dots.length; i++) {
        gsap.to(dots[i], {
          opacity: 0.7,
          duration: 0.9,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.3
        })
      }
    }
  }, [])

  useEffect(() => {
    if (msgRef.current) {
      if (visible) {
        gsap.fromTo(msgRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3 })
      } else {
        gsap.to(msgRef.current, { opacity: 0, duration: 0.3 })
      }
    }
  }, [visible])

  return (
    <div className={`flex items-center gap-3 ${className || ""}`} role="status" aria-label={message}>
      <div ref={dotsRef} className="flex items-center gap-1" aria-hidden="true">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="w-0.5 h-0.5 rounded-full bg-adu-surface0"
            style={{ opacity: 0.2 }}
          />
        ))}
      </div>
      
      <span
        ref={msgRef}
        style={{ opacity: 0 }}
        className="text-[12px] text-adu-text/30 tracking-wide transition-opacity duration-300"
      >
        {message}
      </span>
    </div>
  )
}
