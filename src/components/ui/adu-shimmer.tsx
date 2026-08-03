// AdoreU — Shimmer Primitive
// The atomic building block of every skeleton in AdoreU.
// Philosophy: Skeletons are structural twins. Not gray rectangles.

import { cn } from "@/lib/utils"

interface ShimmerProps {
  className?: string
  width?: string | number
  height?: string | number
  rounded?: "sm" | "md" | "lg" | "xl" | "2xl" | "full"
}

const roundedMap = {
  sm: "rounded-[20px]",
  md: "rounded-[20px]",
  lg: "rounded-[20px]",
  xl: "rounded-[20px]",
  "2xl": "rounded-[20px]",
  full: "rounded-full",
}

/**
 * AduShimmer — Directional shimmer block for skeleton states.
 * Use this instead of bare `adu-shimmer` divs.
 * The shimmer moves left→right, communicating progress, not stasis.
 */
export function AduShimmer({ className, rounded = "lg" }: ShimmerProps) {
  return (
    <div
      className={cn(
        "adu-shimmer",
        roundedMap[rounded || "md"],
        className
      )}
      aria-hidden="true"
    />
  )
}

/**
 * SparklineSkeleton — Animated wave placeholder for sparkline loading state.
 * Visually resembles a live sparkline without data.
 */
export function SparklineSkeleton({
  width = 64,
  height = 24,
  color = "color-mix(in srgb, var(--foreground) 8%, transparent)",
}: {
  width?: number
  height?: number
  color?: string
}) {
  // Generate a gentle static wave path
  const points = [0, 0.3, 0.5, 0.2, 0.6, 0.4, 0.7, 0.5, 0.4, 0.8, 0.6, 0.9, 0.5]
  const coords = points.map((v, i) => ({
    x: (i / (points.length - 1)) * width,
    y: height - v * (height - 4) - 2,
  }))
  const d = coords.reduce((path, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`
    const prev = coords[i - 1]
    const cpx = (prev.x + pt.x) / 2
    return `${path} C ${cpx} ${prev.y}, ${cpx} ${pt.y}, ${pt.x} ${pt.y}`
  }, "")

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="opacity-40"
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="4 3"
      />
    </svg>
  )
}
