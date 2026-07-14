import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { luxuryDuration, luxuryEase } from "@/lib/motion"
import { gsap } from "gsap"

export const CloseButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        onMouseEnter={(e) => gsap.to(e.currentTarget, { scale: 1.05, duration: luxuryDuration.snappy, ease: luxuryEase.snappy, overwrite: true })}
        onMouseLeave={(e) => gsap.to(e.currentTarget, { scale: 1, duration: luxuryDuration.snappy, ease: luxuryEase.snappy, overwrite: true })}
        onMouseDown={(e) => gsap.to(e.currentTarget, { scale: 0.9, duration: 0.1, ease: "power2.out", overwrite: true })}
        onMouseUp={(e) => gsap.to(e.currentTarget, { scale: 1.05, duration: luxuryDuration.snappy, ease: luxuryEase.snappy, overwrite: true })}
        className={cn("w-10 h-10 rounded-full border border-adu-border flex items-center justify-center hover:bg-adu-surface-hover transition-colors shrink-0", className )} 
        {...(props as any)} 
      > 
        <XIcon className="w-5 h-5" />
        <span className="sr-only">Close</span>
      </button>
    )
  }
)
CloseButton.displayName = "CloseButton"
