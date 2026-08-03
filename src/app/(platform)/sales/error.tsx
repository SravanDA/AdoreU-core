"use client"

// AdoreU — Hospitality-Grade Error Recovery
// When something goes wrong, we stay calm and professional.

import { useEffect, useRef } from "react"
import { gsap } from "gsap"
import { Button } from "@/components/ui/button"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    console.error("[AdoreU Error Boundary]", error)
  }, [error])

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(ref.current, { opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power3.out", overwrite: true })
  }, [])

  return (
    <div className="flex-1 flex items-center justify-center bg-adu-background min-h-[60vh]">
      <div ref={ref} className="text-center max-w-sm px-8" style={{ opacity: 0 }}>
        <p className="text-adu-text text-heading font-semibold tracking-tight mb-3">
          Something didn't go as planned.
        </p>
        <p className="text-adu-text-muted text-body font-normal leading-relaxed mb-8">
          We hit an unexpected issue while preparing this view.
          Your data is safe — let's try again.
        </p>
        <Button
          onClick={reset}
          className="bg-[#FFFB56] text-caption font-semibold tracking-wide hover:bg-[#FFFB56]/90 transition-colors"
        >
          Try again
        </Button>
        {error.digest && (
          <p className="mt-6 text-adu-text/15 text-micro tracking-widest uppercase">
            Reference: {error.digest}
          </p>
        )}
      </div>
    </div>
  )
}
