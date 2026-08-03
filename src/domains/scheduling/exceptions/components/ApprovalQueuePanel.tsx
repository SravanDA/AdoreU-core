"use client"

import { logger } from "@/lib/logger"

import React, { useState } from "react"
import { CheckCircle, XCircle, ShieldAlert } from "lucide-react"

import { getPendingApprovalsAction } from "@/platform/identity/actions/approval-queue.actions"
import { Button } from "@/components/ui/button"

export interface ApprovalRequestData {
  id: string
  title: string
  requestedBy: string
  amount: number
  expiresInMinutes: number
}

export function ApprovalQueuePanel() {
  const [approvals, setApprovals] = useState<ApprovalRequestData[]>([])
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  React.useEffect(() => {
    getPendingApprovalsAction().then(res => {
      if (res.success && res.data) {
        // Map database tokens to UI data
        setApprovals(res.data.map((token: any) => ({
          id: token.id,
          title: token.action,
          requestedBy: token.requestedBy,
          amount: 0, // Not stored in ApprovalToken natively
          expiresInMinutes: Math.max(0, Math.round((new Date(token.expiresAt).getTime() - Date.now()) / 60000))
        })))
      }
    })
  }, [])

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds)
    if (newSet.has(id)) newSet.delete(id)
    else newSet.add(id)
    setSelectedIds(newSet)
  }

  const handleBatchApprove = () => {
    // In a real app, this would trigger the PIN entry NumPad overlay
    logger.info("Triggering PIN entry for:", { ids: Array.from(selectedIds) })
    alert(`Enter PIN to approve ${selectedIds.size} requests`)
  }

  if (approvals.length === 0) return null

  return (
    <div className="bg-slate-900 text-adu-text rounded-[24px] p-5  border border-adu-border">
      <div className="flex items-center gap-2 mb-4">
        <ShieldAlert size={20} className="text-amber-400" />
        <h2 className="font-semibold text-lg">Pending Approvals ({approvals.length})</h2>
      </div>

      <div className="flex flex-col gap-3">
        {approvals.map(app => (
          <div 
            key={app.id} 
            className={`flex items-center justify-between p-3 rounded-[20px] border cursor-pointer transition-colors ${
              selectedIds.has(app.id) ? "bg-slate-800 border-indigo-500" : "bg-slate-800/50 border-adu-border hover:bg-slate-800"
            }`}
            onClick={() => toggleSelect(app.id)}
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                selectedIds.has(app.id) ? "bg-indigo-500 border-indigo-500" : "border-adu-border"
              }`}>
                {selectedIds.has(app.id) && <CheckCircle size={14} className="text-adu-text" />}
              </div>
              <div>
                <p className="font-medium text-sm">{app.title}</p>
                <p className="text-xs text-slate-400">By {app.requestedBy} • Expires in {app.expiresInMinutes}m</p>
              </div>
            </div>
            <div className="font-semibold text-amber-400">
              ${app.amount.toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      {selectedIds.size > 0 && (
        <div className="mt-4 flex gap-2">
          <Button 
            onClick={handleBatchApprove}
            className="flex-1 bg-indigo-500 hover:bg-indigo-600 font-medium transition-colors" > Approve Selected ({selectedIds.size}) </Button> <Button className="bg-slate-800 hover:bg-red-500/20 text-red-400 font-medium transition-colors" onClick={() => setSelectedIds(new Set())} > <XCircle size={20} />
          </Button>
        </div>
      )}
    </div>
  )
}
