// AdoreU — Empty State
// Design: Apple onboarding screen. Not SaaS empty state.
// Emotion: Calm, confident, intentional.
// Rule: Every element must earn its existence.

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  heading: string
  body?: string
  className?: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({
  heading,
  body,
  className,
  action,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center min-h-[50vh]",
        className
      )}
    >
      <div className="max-w-md text-center space-y-4">
        <h2 className="text-heading text-white">
          {heading}
        </h2>
        {body && (
          <p className="text-body leading-relaxed">
            {body}
          </p>
        )}
        {action && (
          <div className="pt-6">
            <Button 
              onClick={action.onClick}
              className="bg-adu-periwinkle text-adu-text-inverse hover:opacity-90 rounded-none px-6 h-11 text-[13px] font-semibold"
            >
              {action.label}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
