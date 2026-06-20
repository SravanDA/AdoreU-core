"use client"

import { useEffect, useState } from "react"
import type { BusinessFitnessData } from "../types/business.types"

interface RadarProps {
  data: BusinessFitnessData
}

export function BusinessFitnessRadar({ data }: RadarProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Small delay to trigger the enter animation
    const timer = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(timer)
  }, [])

  const size = 320
  const center = size / 2
  const maxRadius = 120
  
  // Dimensions ordered clockwise starting from top
  const orderedDimensions = [
    data.dimensions.find(d => d.name === "Relationships"),
    data.dimensions.find(d => d.name === "Rebooking"),
    data.dimensions.find(d => d.name === "Reputation"), // Top right, Bottom Right, Bottom, Bottom Left, Top Left
    data.dimensions.find(d => d.name === "Operations"),
    data.dimensions.find(d => d.name === "Revenue Quality"),
    data.dimensions.find(d => d.name === "Team")
  ]

  // Math helpers
  const getCoordinatesForScore = (score: number, index: number, total: number) => {
    // score is 0-100
    const radius = (score / 100) * maxRadius
    // -90 degrees puts index 0 at the very top (12 o'clock)
    const angleInDegrees = -90 + (index * (360 / total))
    const angleInRadians = (angleInDegrees * Math.PI) / 180
    
    return {
      x: center + radius * Math.cos(angleInRadians),
      y: center + radius * Math.sin(angleInRadians)
    }
  }

  // Generate paths
  const generatePolygonPath = (type: "current" | "previous", animated: boolean) => {
    const points = orderedDimensions.map((dim, i) => {
      // If animated is false (initial state), radius is 0
      const score = animated ? (type === "current" ? dim?.currentScore || 0 : dim?.previousScore || 0) : 0
      const { x, y } = getCoordinatesForScore(score, i, 6)
      return `${x},${y}`
    })
    return points.join(" ")
  }

  // Generate grid rings
  const rings = [0.2, 0.4, 0.6, 0.8, 1.0]

  return (
    <div className="w-full relative flex flex-col md:flex-row items-center justify-between py-12 px-6">
      
      {/* Chart Area */}
      <div className="relative w-[320px] h-[320px] flex-shrink-0">
        <svg width={size} height={size} className="overflow-visible">
          <defs>
            <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur1" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur2" />
              <feMerge>
                <feMergeNode in="blur1" />
                <feMergeNode in="blur2" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <radialGradient id="neon-fill" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
              <stop offset="0%" stopColor="#00ffa3" stopOpacity="0.0" />
              <stop offset="100%" stopColor="#00ffa3" stopOpacity="0.15" />
            </radialGradient>
          </defs>

          {/* Subtle Grid Rings */}
          {rings.map((ring, i) => {
            const ringRadius = maxRadius * ring
            const points = Array.from({ length: 6 }).map((_, j) => {
              const angle = -90 + (j * 60)
              const rad = (angle * Math.PI) / 180
              return `${center + ringRadius * Math.cos(rad)},${center + ringRadius * Math.sin(rad)}`
            }).join(" ")
            
            return (
              <polygon
                key={`ring-${i}`}
                points={points}
                fill="none"
                stroke="rgba(255, 255, 255, 0.03)"
                strokeWidth="1"
              />
            )
          })}

          {/* Grid Axes */}
          {Array.from({ length: 6 }).map((_, i) => {
            const { x, y } = getCoordinatesForScore(100, i, 6)
            return (
              <line
                key={`axis-${i}`}
                x1={center}
                y1={center}
                x2={x}
                y2={y}
                stroke="rgba(255, 255, 255, 0.03)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
            )
          })}

          {/* Previous Month Polygon */}
          <polygon
            points={generatePolygonPath("previous", mounted)}
            fill="rgba(255, 255, 255, 0.06)"
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth="1"
            strokeDasharray="2 4"
            style={{ 
              transition: "all 600ms cubic-bezier(0, 0, 0.2, 1)",
              transitionDelay: "100ms",
              opacity: mounted ? 1 : 0
            }}
          />

          {/* Current Month Polygon */}
          <polygon
            points={generatePolygonPath("current", mounted)}
            fill="url(#neon-fill)"
            stroke="#00ffa3"
            strokeWidth="2.5"
            strokeLinejoin="miter"
            filter="url(#neon-glow)"
            style={{ 
              transition: "all 600ms cubic-bezier(0, 0, 0.2, 1)",
              transitionDelay: "200ms",
            }}
          />

          {/* Labels */}
          {orderedDimensions.map((dim, i) => {
            // Push labels out slightly further than the max radius
            const { x, y } = getCoordinatesForScore(125, i, 6)
            const isTop = i === 0
            const isBottom = i === 3
            const isRight = i === 1 || i === 2
            const isLeft = i === 4 || i === 5

            return (
              <text
                key={`label-${i}`}
                x={x}
                y={y}
                fill="var(--color-adu-text-secondary, #989898)"
                fontSize="10"
                fontWeight="700"
                fontFamily="inherit"
                letterSpacing="0.1em"
                textAnchor={isTop || isBottom ? "middle" : isRight ? "start" : "end"}
                dominantBaseline="middle"
                className="uppercase"
                style={{
                  opacity: mounted ? 1 : 0,
                  transition: "opacity 400ms ease-out",
                  transitionDelay: `${300 + (i * 50)}ms`
                }}
              >
                {dim?.name}
              </text>
            )
          })}
        </svg>
      </div>

      {/* Global Score (Top Right of container if desktop) */}
      <div className="absolute top-0 right-6 md:top-8 md:right-8 flex flex-col items-end">
        <span className="text-[10px] text-adu-text-secondary uppercase tracking-widest mb-1">
          Business Fitness
        </span>
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-light tracking-tight text-white">
            {data.overallScore}
          </span>
          <span className="text-2xl font-medium tracking-tight text-adu-text-muted">
            / 100
          </span>
        </div>
      </div>

      {/* Companion Insights Strip */}
      <div className="w-full md:w-auto mt-12 md:mt-0 md:absolute md:bottom-8 md:right-8 flex flex-col gap-4 max-w-[320px]">
        
        {/* Biggest Gain */}
        {data.biggestGain && (
          <div className="flex flex-col gap-1 border-l-2 border-adu-positive/50 pl-3">
            <div className="flex items-center gap-2">
              <span className="text-adu-positive text-[11px] font-bold">↑</span>
              <span className="text-[12px] text-white font-medium">
                {data.biggestGain.dimension} +{data.biggestGain.delta}
              </span>
            </div>
            <span className="text-[13px] text-adu-text-secondary leading-tight">
              {data.biggestGain.explanation}
            </span>
          </div>
        )}

        {/* Biggest Risk */}
        {data.biggestRisk && (
          <div className="flex flex-col gap-1 border-l-2 border-adu-critical/50 pl-3">
            <div className="flex items-center gap-2">
              <span className="text-adu-critical text-[11px] font-bold">↓</span>
              <span className="text-[12px] text-white font-medium">
                {data.biggestRisk.dimension} {data.biggestRisk.delta}
              </span>
            </div>
            <span className="text-[13px] text-adu-text-secondary leading-tight">
              {data.biggestRisk.explanation}
            </span>
          </div>
        )}

        {/* Recommended Action */}
        {data.recommendedAction && (
          <div className="flex flex-col gap-1 border-l-2 border-white/20 pl-3 mt-2 pt-2">
            <span className="text-[10px] text-adu-text-muted uppercase tracking-widest font-medium">
              Recommended Action
            </span>
            <span className="text-[13px] text-white leading-tight mt-1">
              {data.recommendedAction}
            </span>
          </div>
        )}

      </div>
    </div>
  )
}
