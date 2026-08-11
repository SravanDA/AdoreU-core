// AdoreU — Today Domain: Motion System
// Spring presets and animation variants for the nerve center.
// All animations use spring physics, never CSS easing.

import type { Transition, Variants } from "framer-motion"

// ─── Spring Presets ───────────────────────────────────────────

export const springs = {
  snappy: { type: "spring", stiffness: 300, damping: 30 } as Transition,
  gentle: { type: "spring", stiffness: 200, damping: 25 } as Transition,
  bouncy: { type: "spring", stiffness: 400, damping: 20 } as Transition,
  slow: { type: "spring", stiffness: 100, damping: 20 } as Transition,
} as const

// ─── Container Variants ──────────────────────────────────────

export const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
}

export const staggerContainerFast: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.04 },
  },
}

// ─── Item Variants ────────────────────────────────────────────

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: springs.snappy,
  },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.4 },
  },
}

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  show: {
    opacity: 1,
    scale: 1,
    transition: springs.snappy,
  },
}

export const slideUp: Variants = {
  hidden: { opacity: 0, y: 30, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: springs.gentle,
  },
}

// ─── Whisper Animation ────────────────────────────────────────

export const whisperVariants: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 0.6,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
}
