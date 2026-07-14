"use client"

import { useEffect } from "react"
import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Global Application Error:", error)
  }, [error])

  return (
    <div className="min-h-screen bg-adu-background flex flex-col items-center justify-center p-8">
      <div className="max-w-md w-full bg-adu-surface border border-adu-border p-8 rounded-[24px] text-center flex flex-col items-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-xl font-semibold text-adu-text tracking-tight mb-2">Something went wrong!</h2>
        <p className="text-adu-text-secondary text-body leading-relaxed mb-8">
          An unexpected error occurred in the application. We've been notified and are looking into it.
        </p>
        <Button
          onClick={() => reset()}
          className="h-11 px-6 rounded-[12px] bg-white text-adu-text-inverse font-semibold text-body hover:bg-gray-200 transition-colors"
        >
          Try again
        </Button>
      </div>
    </div>
  )
}
