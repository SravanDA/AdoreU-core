"use client"

import React, { useState } from "react"
import { Shield, ShieldAlert, ShieldCheck, ShieldHalf } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface TrustConfig {
  actionType: string
  label: string
  level: number // 0-4
  successRate: number
  circuitTripped: boolean
}

export interface TrustLevelManagerProps {
  configs: TrustConfig[]
  onLevelChange: (actionType: string, newLevel: number) => Promise<void>
  onResetCircuit: (actionType: string) => Promise<void>
}

const LEVEL_DESCRIPTIONS = [
  "Level 0: Shadow Mode (Log only, no UI)",
  "Level 1: Suggest (Show in daily brief for approval)",
  "Level 2: Draft (Pre-fill actions, require 1-click approve)",
  "Level 3: Auto-Execute with Undo (Execute, notify, allow undo)",
  "Level 4: Fully Autonomous (Execute silently, log for audit)"
]

export function TrustLevelManager({ configs, onLevelChange, onResetCircuit }: TrustLevelManagerProps) {
  const [updating, setUpdating] = useState<string | null>(null)

  const handleLevelChange = async (actionType: string, level: number) => {
    setUpdating(actionType)
    try {
      await onLevelChange(actionType, level)
    } finally {
      setUpdating(null)
    }
  }

  const handleReset = async (actionType: string) => {
    setUpdating(actionType)
    try {
      await onResetCircuit(actionType)
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="bg-adu-neon text-white border-transparent rounded-[12px]  border border-adu-border overflow-hidden">
      <div className="p-6 border-b border-adu-border bg-adu-surface-hover/50">
        <h2 className="text-lg font-medium text-adu-text flex items-center gap-2">
          <Shield className="w-5 h-5 text-adu-accent" />
          AI Trust Configuration
        </h2>
        <p className="text-sm text-adu-text-muted mt-1">
          Control how much autonomy the AI has for different types of actions. Trust levels automatically adjust based on success rates.
        </p>
      </div>
      
      <div className="divide-y divide-gray-100">
        {configs.map(config => (
          <div key={config.actionType} className="p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between hover:bg-adu-surface-hover/50 transition-colors">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-medium text-adu-text">{config.label}</h3>
                
                {config.circuitTripped ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-adu-critical/10 text-adu-critical">
                    <ShieldAlert className="w-3 h-3" />
                    Circuit Tripped
                  </span>
                ) : config.successRate >= 90 ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-adu-success/10 text-adu-success">
                    <ShieldCheck className="w-3 h-3" />
                    High Trust ({config.successRate}%)
                  </span>
                ) : config.successRate >= 70 ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-adu-accent/10 text-adu-accent">
                    <ShieldHalf className="w-3 h-3" />
                    Building Trust ({config.successRate}%)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-adu-warning/10 text-adu-warning">
                    <Shield className="w-3 h-3" />
                    Low Trust ({config.successRate}%)
                  </span>
                )}
              </div>
              
              <div className="text-sm text-adu-text-secondary">
                {LEVEL_DESCRIPTIONS[config.level]}
              </div>
            </div>
            
            <div className="w-full md:w-auto flex flex-col items-end gap-3">
              {config.circuitTripped ? (
                <div className="flex items-center gap-3">
                  <span className="text-xs text-adu-critical max-w-[200px] text-right">
                    Too many recent failures. AI automation disabled for this action.
                  </span>
                  <Button 
                    onClick={() => handleReset(config.actionType)}
                    disabled={updating === config.actionType}
                    className="px-3 py-1.5 bg-adu-critical/10 text-adu-critical hover:bg-adu-critical/10 text-sm font-medium rounded-[12px] transition-colors disabled:opacity-50"
                  >
                    Reset Circuit
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-adu-surface p-1 rounded-[16px]">
                  {[0, 1, 2, 3, 4].map(level => (
                    <Button
                      key={level}
                      onClick={() => handleLevelChange(config.actionType, level)}
                      disabled={updating === config.actionType}
                      className={`w-5 h-5 flex items-center justify-center rounded-[12px] text-sm font-medium transition-all ${
                        config.level === level 
                          ? 'bg-adu-neon text-white border-transparent text-adu-accent  border border-adu-border' 
                          : 'text-adu-text-muted hover:text-adu-text hover:opacity-90/50'
                      }`}
                      title={LEVEL_DESCRIPTIONS[level]}
                    >
                      L{level}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
