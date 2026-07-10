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
    <div className="bg-white border border-indigo-100 rounded-[20px] p-4 shadow-sm relative overflow-hidden transition-all hover:shadow-md">
      <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
      
      <div className="flex items-start justify-between">
        <div className="flex-1 pr-4">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <h4 className="font-semibold text-gray-900 text-sm">{title}</h4>
            <div className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              confidence >= 90 ? 'bg-green-100 text-green-700' :
              confidence >= 75 ? 'bg-blue-100 text-blue-700' :
              'bg-orange-100 text-orange-700'
            }`}>
              {confidence}% confidence
            </div>
          </div>
          
          <p className="text-gray-600 text-sm mb-3">{description}</p>
          
          {reasoning.length > 0 && (
            <div className="mb-3">
              <button 
                onClick={() => setShowReasoning(!showReasoning)}
                className="text-xs text-indigo-600 font-medium hover:underline focus:outline-none"
              >
                {showReasoning ? 'Hide reasoning' : 'Why this action?'}
              </button>
              
              {showReasoning && (
                <div className="mt-2 bg-indigo-50 rounded-[16px] p-3 text-xs space-y-1.5">
                  {reasoning.map((reason, idx) => (
                    <div key={idx} className="flex items-start gap-1.5">
                      <div className="w-1 h-1 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                      <span className="text-indigo-900/80">{reason}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-2 pt-3 border-t border-gray-100">
        <div className="flex items-center text-xs text-gray-500 font-medium">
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
              className="flex items-center justify-center p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-[20px] transition-colors disabled:opacity-50"
              title="Modify action"
            >
              <Edit className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={handleReject}
            disabled={isApproving || isRejecting}
            className="flex items-center justify-center p-1.5 text-red-900 hover:text-red-700 hover:bg-red-100 rounded-[20px] transition-colors disabled:opacity-50" title="Reject action" > <X className="w-4 h-4" />
          </button>
          <button
            onClick={handleApprove}
            disabled={isApproving || isRejecting}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-sm font-medium rounded-[20px] hover:bg-indigo-700 transition-colors disabled:opacity-50" > {isApproving ? ( <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
