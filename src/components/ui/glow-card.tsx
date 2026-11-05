import * as React from "react"
import { cn } from "@/lib/utils"

export interface GlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glowColor?: string
  glowOrigin?: "top left" | "top right" | "bottom left" | "bottom right" | "center"
  interactive?: boolean
  glowIntensityHex?: string
}

export const GlowCard = React.forwardRef<HTMLDivElement, GlowCardProps>(
  (
    {
      className,
      glowColor,
      glowOrigin,
      interactive = true,
      glowIntensityHex,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative overflow-hidden bg-card border border-border/50 rounded-lg",
          interactive && "transition-colors hover:border-border/80",
          className
        )}
        {...props}
      >
        <div className="relative z-10 h-full w-full">{children}</div>
      </div>
    )
  }
)

GlowCard.displayName = "GlowCard"
