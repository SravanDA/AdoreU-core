// AdoreU Luxury Motion System (V2 — GSAP)
// Centralized physics tokens for a heavy, deliberate, and flawless UI feel.
// All animations are driven by GSAP. No framer-motion dependency.

export const luxuryEase = {
  // Micro-interactions: Apple-like button tap — instant press, graceful release
  snappy: "back.out(2)",

  // Macro-interactions: Fluid and weighted (modals, sheets, dropdowns)
  fluid: "power4.out",

  // Spatial transitions: Smooth layout shifts (page loads, grid resizes)
  slow: "power3.out",

  // Standard ease-out quint for fades / sequenced content
  ease: "power4.out",
} as const

export const luxuryDuration = {
  snappy: 0.25,
  fluid: 0.4,
  slow: 0.5,
  exit: 0.2,
  stagger: 0.05,
} as const

// Legacy alias — keeps old call-sites that reference luxuryPhysics compiling
export const luxuryPhysics = luxuryEase

// GSAP config for page transitions (used by template.tsx via useGSAP)
export const pageTransitionConfig = {
  from: { opacity: 0, y: 8 },
  to: { opacity: 1, y: 0, duration: luxuryDuration.fluid, ease: luxuryEase.fluid },
  exit: { opacity: 0, y: -8, duration: luxuryDuration.exit, ease: "power2.in" },
} as const

// GSAP stagger config
export const staggerConfig = {
  from: { opacity: 0, y: 12 },
  to: { opacity: 1, y: 0, duration: luxuryDuration.fluid, ease: luxuryEase.ease },
  stagger: luxuryDuration.stagger,
} as const
