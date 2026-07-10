"use client"

// AdoreU — Hospitality-Grade Error Recovery
// When something goes wrong, we stay calm and professional.

import { useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("[AdoreU Error Boundary]", error)
  }, [error])

  return (
    <div className="flex-1 flex items-center justify-center bg-adu-background min-h-[60vh]">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="text-center max-w-sm px-8"
      >
        <p className="text-white text-heading font-semibold tracking-tight mb-3">
          Something didn't go as planned.
        </p>
        <p className="text-white/40 text-body font-normal leading-relaxed mb-8">
          We hit an unexpected issue while preparing this view.
          Your data is safe — let's try again.
        </p>
        <Button
          onClick={reset}
          className="px-6 py-3 bg-[#FFFB56] text-caption font-semibold tracking-wide rounded-[16px] hover:bg-[#FFFB56]/90 transition-colors"
        >
          Try again
        </Button>
        {error.digest && (
          <p className="mt-6 text-white/15 text-micro tracking-widest uppercase">
            Reference: {error.digest}
          </p>
        )}
      </motion.div>
    </div>
  )
}
