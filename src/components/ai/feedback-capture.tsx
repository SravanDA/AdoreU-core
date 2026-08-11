"use client"

import React, { useState } from "react"
import { ThumbsUp, ThumbsDown } from "lucide-react"

export interface FeedbackCaptureProps {
  decisionId: string
  onFeedbackRecorded?: (response: 'accepted' | 'rejected') => void
}

export function FeedbackCapture({ decisionId, onFeedbackRecorded }: FeedbackCaptureProps) {
  const [feedback, setFeedback] = useState<'accepted' | 'rejected' | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleFeedback = async (type: 'accepted' | 'rejected') => {
    if (feedback || isSubmitting) return
    setIsSubmitting(true)
    
    try {
      // In a real app, this would be a server action:
      // await authorizeDecisionAction(decisionId) 
      // or recordRejectionAction(decisionId)
      
      setFeedback(type)
      onFeedbackRecorded?.(type)
    } catch (e) {
      console.error(e)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (feedback) {
    return (
      <div className="flex items-center gap-2 text-xs font-medium text-adu-text-muted">
        {feedback === 'accepted' ? (
          <><ThumbsUp className="w-3.5 h-3.5 text-adu-success" /> Helpful</>
        ) : (
          <><ThumbsDown className="w-3.5 h-3.5 text-adu-critical" /> Not helpful</>
        )}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs text-adu-text-muted mr-1">Was this useful?</span>
      <button 
        onClick={() => handleFeedback('accepted')}
        disabled={isSubmitting}
        className="p-1 text-adu-text-secondary hover:text-adu-success/70 hover:bg-adu-success/10/10 rounded transition-colors disabled:opacity-50"
        title="Yes, this is a good recommendation"
      >
        <ThumbsUp className="w-3.5 h-3.5" />
      </button>
      <button 
        onClick={() => handleFeedback('rejected')}
        disabled={isSubmitting}
        className="p-1 text-adu-text hover:text-adu-critical/70 hover:bg-adu-surface-hover rounded transition-colors disabled:opacity-50"
        title="No, this is incorrect or irrelevant"
      >
        <ThumbsDown className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
