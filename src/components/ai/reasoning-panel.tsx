"use client"

import React, { useState } from "react"
import { BrainCircuit, ChevronDown, ChevronUp } from "lucide-react"

export interface ReasoningPanelProps {
  reasoning: string[]
}

export function ReasoningPanel({ reasoning }: ReasoningPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  if (!reasoning || reasoning.length === 0) return null

  return (
    <div className="mt-3 bg-indigo-50/50 rounded-[20px] border border-indigo-100/50 overflow-hidden">
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-indigo-700 hover:bg-indigo-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>AI Reasoning</span>
        </div>
        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>
      
      {isExpanded && (
        <div className="px-3 pb-3 pt-1 text-sm text-indigo-900/80">
          <ul className="space-y-1.5 list-disc pl-5 marker:text-indigo-300">
            {reasoning.map((reason, index) => (
              <li key={index}>{reason}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
