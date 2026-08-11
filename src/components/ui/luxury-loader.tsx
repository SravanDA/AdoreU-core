import React from "react"
import { motion } from "framer-motion"
import { luxurySpring } from "@/lib/framer-motion"
import { cn } from "@/lib/utils"

interface LuxuryLoaderProps {
  className?: string
  text?: string
}

export function LuxuryLoader({ className, text = "Loading" }: LuxuryLoaderProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-6 p-8", className)}>
      <div className="relative flex items-center justify-center w-12 h-12">
        {/* Outer glowing ring */}
        <motion.div
          initial={{ opacity: 0.3, scale: 0.8 }}
          animate={{ opacity: 0, scale: 1.5 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeOut",
          }}
          className="absolute inset-0 rounded-full border border-adu-text/20"
        />
        
        {/* Inner pulsing core */}
        <motion.div
          animate={{
            scale: [1, 0.85, 1],
            opacity: [0.8, 1, 0.8],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="w-4 h-4 bg-adu-text rounded-full shadow-[0_0_15px_rgba(255,255,255,0.3)] dark:shadow-[0_0_15px_rgba(255,255,255,0.1)]"
        />
      </div>

      {/* Elegant text reveal */}
      {text && (
        <motion.p
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={luxurySpring.slow}
          className="text-xs font-medium tracking-[0.1em] text-adu-text-muted uppercase"
        >
          {text}
          <motion.span
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            ...
          </motion.span>
        </motion.p>
      )}
    </div>
  )
}
