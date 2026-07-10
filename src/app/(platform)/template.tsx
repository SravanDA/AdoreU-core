"use client"

import { motion } from "framer-motion"
import { pageTransitionVariants } from "@/lib/motion"

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageTransitionVariants}
      className="flex flex-col h-full w-full"
    >
      {children}
    </motion.div>
  )
}
