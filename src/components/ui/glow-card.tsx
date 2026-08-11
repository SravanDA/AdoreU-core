import * as React from "react"
import { cn } from "@/lib/utils"

export interface GlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The hex color for the glow (e.g., 'var(--adu-positive)'). An alpha channel will be appended automatically. */
  glowColor?: string
  /** Where the permanent ambient glow originates from. Default: 'bottom right' */
  glowOrigin?: "top left" | "top right" | "bottom left" | "bottom right" | "center"
  /** Whether to include the interactive hover state gradient */
  interactive?: boolean
  /** Opacity hex suffix for the permanent glow. Default: "15" (~8% opacity) */
  glowIntensityHex?: string
}

export const GlowCard = React.forwardRef<HTMLDivElement, GlowCardProps>(
  (
    {
      className,
      glowColor = 'var(--foreground)',
      glowOrigin = "bottom right",
      interactive = true,
      glowIntensityHex = "15",
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative overflow-hidden bg-transparent",
          interactive && "group transition-colors cursor-pointer active:scale-[0.98]",
          className
        )}
        {...props}
      >
        {/* Permanent ambient glow */}
        <div
          className={cn(
            "absolute inset-0 pointer-events-none transition-opacity duration-500",
            interactive && "group-hover:opacity-60"
          )}
          style={{
            background: `radial-gradient(circle at ${glowOrigin}, ${glowColor}${glowIntensityHex}, transparent 70%)`,
          }}
        />

        {/* Subtle hover gradient for interactivity */}
        {interactive && (
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none"
            style={{
              background: `radial-gradient(circle at top right, ${glowColor}10, transparent 70%)`,
            }}
          />
        )}

        {/* Content container */}
        <div className="relative z-10 h-full w-full">{children}</div>
      </div>
    )
  }
)

GlowCard.displayName = "GlowCard"
