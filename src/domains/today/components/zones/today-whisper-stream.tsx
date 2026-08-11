"use client"

// AdoreU — Linear-Grade Today Operational Tips & Observations
// Clean ticker displaying real-time operational insights and tips.

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { whisperVariants } from "../signature/motion"
import { Info, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface TodayWhisperStreamProps {
  whispers: string[]
  className?: string
}

export function TodayWhisperStream({ whispers, className }: TodayWhisperStreamProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (whispers.length <= 1 || isPaused) return
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % whispers.length)
    }, 7000)
    return () => clearInterval(interval)
  }, [whispers.length, isPaused])

  if (!whispers || whispers.length === 0) return null

  const activeWhisper = whispers[currentIndex] || whispers[0]

  return (
    <div
      className={cn(
        "w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#0e1014] border border-[#1f2026] text-[12px] text-zinc-400 transition-colors hover:border-[#272832]",
        className
      )}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
        <div className="min-w-0 flex-1 overflow-hidden relative h-[18px] flex items-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentIndex}
              variants={whisperVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="truncate text-[12px] font-normal leading-tight text-zinc-300"
            >
              {activeWhisper}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {whispers.length > 1 && (
        <div className="flex items-center gap-1.5 shrink-0 ml-3 text-[11px] font-mono text-zinc-400">
          <span>
            {currentIndex + 1}/{whispers.length}
          </span>
          <button
            onClick={() => setCurrentIndex((prev) => (prev + 1) % whispers.length)}
            className="p-0.5 rounded hover:bg-[#1f2028] text-zinc-400 hover:text-white transition-colors"
            title="Next note"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
