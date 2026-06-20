// AdoreU — Sparkline Component
// Pure SVG sparkline. Communicates direction, not precision.
// Animation: Draws itself left to right on mount — like Apple Stocks.
// Rules: subtle, never decorative, gradient fill optional.

"use client"

import { useEffect, useRef, useState } from "react"
import type { SparklinePoint } from "@/domains/intelligence/types/owner-intelligence.types"
import { cn } from "@/lib/utils"

interface SparklineProps {
  points: SparklinePoint[]
  color?: string
  gradientColor?: string
  width?: number
  height?: number
  className?: string
  animated?: boolean
}

export function Sparkline({
  points,
  color = "#4ADE80",
  gradientColor,
  width = 80,
  height = 32,
  className,
  animated = true,
}: SparklineProps) {
  const lineRef = useRef<SVGPathElement>(null)
  const [isReady, setIsReady] = useState(false)
  const [pathLength, setPathLength] = useState(1000)

  useEffect(() => {
    if (lineRef.current) {
      const length = lineRef.current.getTotalLength()
      setPathLength(length)
      // Trigger the draw on next frame
      requestAnimationFrame(() => setIsReady(true))
    }
  }, [points])

  if (!points || points.length < 2) return null

  const values = points.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const padX = 2
  const padY = 3
  const innerW = width - padX * 2
  const innerH = height - padY * 2

  const coords = points.map((p, i) => ({
    x: padX + (i / (points.length - 1)) * innerW,
    y: padY + innerH - ((p.value - min) / range) * innerH,
  }))

  // Build smooth path using cubic bezier
  const d = coords.reduce((path, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`
    const prev = coords[i - 1]
    const cpx = (prev.x + pt.x) / 2
    return `${path} C ${cpx} ${prev.y}, ${cpx} ${pt.y}, ${pt.x} ${pt.y}`
  }, "")

  // Fill path (close down to bottom)
  const last = coords[coords.length - 1]
  const first = coords[0]
  const fillD = `${d} L ${last.x} ${height} L ${first.x} ${height} Z`

  const gradId = `spark-grad-${color.replace("#", "")}-${width}`
  const fill = gradientColor ?? color

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn("overflow-visible", className)}
      aria-hidden="true"
    >
      <defs>
        <filter id={`glow-${gradId}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fill} stopOpacity="0.3" />
          <stop offset="100%" stopColor={fill} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Area fill — fades in after line draws */}
      <path
        d={fillD}
        fill={`url(#${gradId})`}
        style={{
          opacity: isReady ? 1 : 0,
          transition: animated ? "opacity 0.3s ease 0.5s" : "none",
        }}
      />

      {/* Line — draws itself left to right */}
      <path
        ref={lineRef}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#glow-${gradId})`}
        style={
          animated
            ? {
                strokeDasharray: pathLength,
                strokeDashoffset: isReady ? 0 : pathLength,
                transition: "stroke-dashoffset 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
              }
            : {}
        }
      />
      
      {/* Endpoint Dot */}
      <circle
        cx={last.x}
        cy={last.y}
        r="2.5"
        fill="#fff"
        stroke={color}
        strokeWidth="1.5"
        filter={`url(#glow-${gradId})`}
        style={{
          opacity: isReady ? 1 : 0,
          transition: animated ? "opacity 0.3s ease 0.8s" : "none",
        }}
      />
    </svg>
  )
}

