"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Banknote } from "lucide-react"

interface PosProcessingOverlayProps {
  open: boolean
}

export function PosProcessingOverlay({ open }: PosProcessingOverlayProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
        >
          <div className="relative flex flex-col items-center justify-center">
            
            {/* Glowing Orbs Behind */}
            <motion.div 
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.5, 0.8, 0.5]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute w-48 h-48 rounded-full bg-fuchsia-600/50 blur-3xl"
            />
            <motion.div 
              animate={{ 
                scale: [1, 1.1, 1],
                opacity: [0.6, 1, 0.6]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5
              }}
              className="absolute w-40 h-40 rounded-full bg-violet-600/60 blur-2xl"
            />

            {/* Central Icon */}
            <div className="relative z-10 w-32 h-32 rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-600 flex items-center justify-center shadow-[0_0_40px_rgba(139,92,246,0.6)]">
              <Banknote className="w-14 h-14 text-white" />
            </div>

            {/* Text */}
            <h2 className="relative z-10 mt-10 text-3xl font-semibold text-white tracking-tight">
              Processing payment
            </h2>
            
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
