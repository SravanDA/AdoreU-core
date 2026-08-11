export const luxurySpring = {
  // Snappy but fluid micro-interactions (buttons, hovers)
  snappy: {
    type: "spring",
    stiffness: 400,
    damping: 30,
    mass: 0.8,
  },
  // Smooth, deliberate macro-interactions (layout shifts, modals, sheets)
  fluid: {
    type: "spring",
    stiffness: 250,
    damping: 25,
    mass: 1,
  },
  // Very slow, deliberate (loading states)
  slow: {
    type: "spring",
    stiffness: 150,
    damping: 20,
    mass: 1.5,
  },
} as const;

export const luxuryVariants = {
  // Use for staggered list entrances (like Command Palette results)
  staggerContainer: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  },
  staggerItem: {
    hidden: { opacity: 0, y: 10, filter: "blur(4px)" },
    visible: { 
      opacity: 1, 
      y: 0, 
      filter: "blur(0px)",
      transition: luxurySpring.fluid
    },
    exit: { opacity: 0, y: -10, transition: luxurySpring.snappy },
  },
  // Use for mounting/unmounting text or labels smoothly (like collapsed sidebar labels)
  fadeSlide: {
    hidden: { opacity: 0, x: -10, filter: "blur(4px)" },
    visible: { opacity: 1, x: 0, filter: "blur(0px)", transition: luxurySpring.fluid },
    exit: { opacity: 0, x: -10, filter: "blur(4px)", transition: luxurySpring.snappy },
  }
} as const;
