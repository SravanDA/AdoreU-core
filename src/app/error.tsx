"use client"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] gap-4 p-8 bg-adu-surface rounded-xl border border-adu-border text-center m-6">
      <div className="w-5 h-5 rounded-full bg-adu-critical/10 flex items-center justify-center">
        <AlertTriangle className="w-5 h-5 text-adu-critical" />
      </div>
      <h2 className="text-h3 font-display">Something went wrong</h2>
      <p className="text-adu-text-secondary text-body1 max-w-md">
        {error.message || "An unexpected error occurred while rendering this view. Our team has been notified."}
      </p>
      <Button onClick={() => reset()} variant="default" className="mt-4">
        Try again
      </Button>
    </div>
  )
}
