"use client"

import React from "react"
import { PreparedActionCard, PreparedActionProps } from "./prepared-action-card"
import { Sparkles, CheckCircle2 } from "lucide-react"

export interface ActionQueueProps {
  actions: Omit<PreparedActionProps, "onApprove" | "onReject" | "onModify">[]
  onApproveAction: (id: string) => Promise<void>
  onRejectAction: (id: string) => Promise<void>
  onModifyAction?: (id: string) => void
  title?: string
  emptyMessage?: string
}

export function ActionQueue({
  actions,
  onApproveAction,
  onRejectAction,
  onModifyAction,
  title = "AI Action Queue",
  emptyMessage = "You're all caught up! No pending AI actions."
}: ActionQueueProps) {
  
  if (actions.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-100 rounded-[20px] p-8 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
          <CheckCircle2 className="w-6 h-6 text-green-600" />
        </div>
        <h3 className="text-gray-900 font-medium">{emptyMessage}</h3>
        <p className="text-gray-500 text-sm mt-1">
          When AI identifies high-confidence actions, they will appear here for your approval.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        </div>
        <div className="bg-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
          {actions.length} Pending
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((action) => (
          <PreparedActionCard
            key={action.id}
            {...action}
            onApprove={onApproveAction}
            onReject={onRejectAction}
            onModify={onModifyAction}
          />
        ))}
      </div>
    </div>
  )
}
