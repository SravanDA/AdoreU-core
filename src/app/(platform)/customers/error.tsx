"use client"

// AdoreU — Hospitality-Grade Error Recovery
// When something goes wrong, we stay calm and professional.

import { useEffect } from "react"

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
      <div className="text-center max-w-sm px-8 adu-reveal" >
        <p className="text-adu-text text-heading font-medium tracking-tight mb-3">
          Something didn't go as planned.
        </p>
        <p className="text-adu-text-muted text-body font-normal leading-relaxed mb-8">
          We hit an unexpected issue while preparing this view.
          Your data is safe — let's try again.
        </p>
        <Button
          onClick={reset}
          className="bg-primary text-caption font-medium tracking-tight hover:bg-primary/90 transition-colors"
        >
          Try again
        </Button>
        {error.digest && (
          <p className="mt-6 text-adu-text/15 text-micro tracking-tight uppercase">
            Reference: {error.digest}
          </p>
        )}
      </div>
    </div>
  )
}
