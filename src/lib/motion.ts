// AdoreU Luxury Motion System (V1)
// Centralized physics tokens for a heavy, deliberate, and flawless UI feel.

import { Variants } from "framer-motion"

export const luxuryPhysics = {
  // Micro-interactions: Snappy but organic (buttons, checkboxes)
  snappy: { type: "spring", stiffness: 400, damping: 30 } as const,
  
  // Macro-interactions: Fluid and weighted (modals, sheets, dropdowns)
  fluid: { type: "spring", stiffness: 300, damping: 30 } as const,
  
  // Spatial transitions: Smooth layout shifts (page loads, grid resizes)
  slow: { type: "spring", stiffness: 200, damping: 40 } as const,
  
  // Fades and complex orchestrations
  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
  duration: 0.5,
}

// Common global variants
export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 5 },
  animate: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: luxuryPhysics.duration, ease: luxuryPhysics.ease } 
  },
  exit: { 
    opacity: 0, 
    transition: { duration: 0.2, ease: "linear" } 
  }
}

export const staggerContainerVariants: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
}

export const staggerItemVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { 
    opacity: 1, 
    y: 0, 
    transition: luxuryPhysics.fluid 
  }
}
