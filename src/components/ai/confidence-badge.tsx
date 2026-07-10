"use client"

import React from "react"
import { Sparkles, Info } from "lucide-react"

export interface ConfidenceBadgeProps {
  score: number
  factors?: string[]
}

export function ConfidenceBadge({ score, factors = [] }: ConfidenceBadgeProps) {
  let colorClass = "bg-green-500/10 text-green-400 border-green-500/20"
  let iconColor = "text-green-500"

  if (score < 60) {
    colorClass = "bg-orange-500/10 text-orange-400 border-orange-500/20"
    iconColor = "text-orange-500"
  } else if (score < 80) {
    colorClass = "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
    iconColor = "text-yellow-500"
  }

  return (
    <div className={`group relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${colorClass}`}>
      <Sparkles className={`w-3.5 h-3.5 ${iconColor}`} />
      <span>{score}% Match</span>
      
      {factors.length > 0 && (
        <Info className="w-3.5 h-3.5 opacity-50 cursor-help ml-1" />
      )}

      {factors.length > 0 && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 bg-adu-background border border-white/15 text-white text-xs rounded shadow-lg p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
          <p className="font-semibold mb-1 opacity-80">AI Confidence Factors:</p>
          <ul className="list-disc pl-3 space-y-0.5">
            {factors.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
