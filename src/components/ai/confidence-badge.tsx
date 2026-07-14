"use client"

import React from "react"
import { Sparkles, Info } from "lucide-react"

export interface ConfidenceBadgeProps {
  score: number
  factors?: string[]
}

export function ConfidenceBadge({ score, factors = [] }: ConfidenceBadgeProps) {
  let colorClass = "bg-adu-positive/10 text-adu-positive border-adu-positive/20"
  let iconColor = "text-adu-positive"

  if (score < 60) {
    colorClass = "bg-adu-giraffe/10 text-adu-giraffe border-adu-giraffe/20"
    iconColor = "text-adu-giraffe"
  } else if (score < 80) {
    colorClass = "bg-adu-giraffe/10 text-adu-giraffe border-adu-giraffe/20"
    iconColor = "text-adu-giraffe"
  }

  return (
    <div className={`group relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${colorClass}`}>
      <Sparkles className={`w-3.5 h-3.5 ${iconColor}`} />
      <span>{score}% Match</span>
      
      {factors.length > 0 && (
        <Info className="w-3.5 h-3.5 opacity-50 cursor-help ml-1" />
      )}

      {factors.length > 0 && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 bg-adu-background border border-adu-border text-adu-text text-xs rounded shadow-lg p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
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
