"use client"

import { Button } from "@/components/ui/button"
import { AlertCircle } from "lucide-react"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html>
      <body>
        <div className="flex h-screen w-screen flex-col items-center justify-center bg-adu-background p-6 text-adu-text">
          <AlertCircle className="mb-4 h-12 w-12 text-red-500" />
          <h2 className="mb-2 text-2xl font-semibold">Critical Application Error</h2>
          <p className="mb-6 max-w-md text-center text-adu-text-muted">
            A fatal error occurred at the root level of the application.
          </p>
          {process.env.NODE_ENV !== "production" && (
            <pre className="mb-6 max-w-2xl overflow-auto rounded-[16px] bg-adu-surface border border-adu-border p-4 text-xs text-adu-text-secondary">
              {error.message}
              {"\n"}
              {error.stack}
            </pre>
          )}
          <Button onClick={() => reset()}>Try again</Button>
        </div>
      </body>
    </html>
  )
}
