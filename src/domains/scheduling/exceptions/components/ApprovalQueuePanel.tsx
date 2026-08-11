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
    <div className="bg-adu-background text-adu-text rounded-[12px] p-5  border border-adu-border">
      <div className="flex items-center gap-2 mb-4">
        <ShieldAlert size={20} className="text-adu-warning/70" />
        <h2 className="font-medium text-lg">Pending Approvals ({approvals.length})</h2>
      </div>

      <div className="flex flex-col gap-3">
        {approvals.map(app => (
          <div 
            key={app.id} 
            className={`flex items-center justify-between p-3 rounded-[12px] border cursor-pointer transition-colors ${
              selectedIds.has(app.id) ? "bg-adu-background border-adu-accent" : "bg-adu-background/50 border-adu-border hover:bg-adu-background"
            }`}
            onClick={() => toggleSelect(app.id)}
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                selectedIds.has(app.id) ? "bg-adu-accent border-adu-accent" : "border-adu-border"
              }`}>
                {selectedIds.has(app.id) && <CheckCircle size={14} className="text-adu-text" />}
              </div>
              <div>
                <p className="font-medium text-sm">{app.title}</p>
                <p className="text-xs text-adu-text-muted">By {app.requestedBy} • Expires in {app.expiresInMinutes}m</p>
              </div>
            </div>
            <div className="font-medium text-adu-warning/70">
              ${app.amount.toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      {selectedIds.size > 0 && (
        <div className="mt-4 flex gap-2">
          <Button 
            onClick={handleBatchApprove}
            className="flex-1 bg-adu-accent hover:bg-adu-accent font-medium transition-colors" > Approve Selected ({selectedIds.size}) </Button> <Button className="bg-adu-background hover:bg-adu-critical/20 text-adu-critical/70 font-medium transition-colors" onClick={() => setSelectedIds(new Set())} > <XCircle size={20} />
          </Button>
        </div>
      )}
    </div>
  )
}
