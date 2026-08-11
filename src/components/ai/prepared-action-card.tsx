"use client"

import React, { useState } from "react"
import { Check, X, Edit, Clock, Sparkles } from "lucide-react"

export interface PreparedActionProps {
  id: string
  actionType: string
  title: string
  description: string
  confidence: number
  reasoning: string[]
  expiresAt: Date
  onApprove: (id: string) => Promise<void>
  onReject: (id: string) => Promise<void>
  onModify?: (id: string) => void
}

export function PreparedActionCard({
  id,
  title,
  description,
  confidence,
  reasoning,
  expiresAt,
  onApprove,
  onReject,
  onModify
}: PreparedActionProps) {
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  const [showReasoning, setShowReasoning] = useState(false)

  const handleApprove = async () => {
    setIsApproving(true)
    try {
      await onApprove(id)
    } finally {
      setIsApproving(false)
    }
  }

  const handleReject = async () => {
    setIsRejecting(true)
    try {
      await onReject(id)
    } finally {
      setIsRejecting(false)
    }
  }

  const isExpired = new Date() > expiresAt
  const timeRemaining = Math.max(0, Math.floor((expiresAt.getTime() - new Date().getTime()) / 60000)) // in minutes

  if (isExpired) return null

  return (
    <div className="bg-adu-surface border border-adu-border rounded-[12px] p-4  relative overflow-hidden transition-all hover:">
      <div className="absolute top-0 left-0 w-1 h-full bg-adu-neon text-white border-transparent" />
      
      <div className="flex items-start justify-between">
        <div className="flex-1 pr-4">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-adu-text" />
            <h4 className="font-medium text-adu-text text-sm">{title}</h4>
            <div className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              confidence >= 90 ? 'bg-adu-positive/10 text-adu-positive border border-adu-positive/20' :
              confidence >= 75 ? 'bg-adu-zoom/10 text-adu-zoom border border-adu-zoom/20' :
              'bg-adu-giraffe/10 text-adu-giraffe border border-adu-giraffe/20'
            }`}>
              {confidence}% confidence
            </div>
          </div>
          
          <p className="text-adu-text-secondary text-sm mb-3">{description}</p>
          
          {reasoning.length > 0 && (
            <div className="mb-3">
              <button 
                onClick={() => setShowReasoning(!showReasoning)}
                className="text-xs text-adu-text font-medium hover:underline focus:outline-none"
              >
                {showReasoning ? 'Hide reasoning' : 'Why this action?'}
              </button>
              
              {showReasoning && (
                <div className="mt-2 bg-adu-background rounded-[16px] p-3 text-xs space-y-1.5">
                  {reasoning.map((reason, idx) => (
                    <div key={idx} className="flex items-start gap-1.5">
                      <div className="w-1 h-1 rounded-full bg-adu-text-muted mt-1.5 shrink-0" />
                      <span className="text-adu-text-secondary">{reason}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-2 pt-3 border-t border-adu-border">
        <div className="flex items-center text-xs text-adu-text-muted font-medium">
          <Clock className="w-3.5 h-3.5 mr-1" />
          {timeRemaining > 60 
            ? `Expires in ${Math.floor(timeRemaining / 60)}h ${timeRemaining % 60}m` 
            : `Expires in ${timeRemaining}m`}
        </div>
        
        <div className="flex gap-2">
          {onModify && (
            <button
              onClick={() => onModify(id)}
              disabled={isApproving || isRejecting}
              className="flex items-center justify-center p-1.5 text-adu-text-muted hover:text-adu-text hover:bg-adu-surface-hover rounded-[12px] transition-colors disabled:opacity-50"
              title="Modify action"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={handleReject}
            disabled={isApproving || isRejecting}
            className="flex items-center justify-center p-1.5 text-adu-text-muted hover:text-adu-critical/70 hover:bg-adu-surface-hover rounded-[12px] transition-colors disabled:opacity-50" title="Reject action" > <X className="w-4 h-4" />
          </button>
          <button
            onClick={handleApprove}
            disabled={isApproving || isRejecting}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-adu-neon text-white border-transparent text-adu-text-inverse text-sm font-medium rounded-[12px] hover:opacity-90 transition-colors disabled:opacity-50" > {isApproving ? ( <div className="w-4 h-4 border border-adu-border border-t-adu-text-inverse rounded-full animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            Approve
          </button>
        </div>
      </div>
    </div>
  )
}
