"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { grantApprovalAction } from "../actions/approval.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { toast } from "sonner"
import { Lock, Loader2 } from "lucide-react"
import { ValidationLibrary } from "@/lib/validation-library"

interface Approver {
  id: string
  fullName: string
  avatarUrl: string | null
  role: string
}

interface ApprovalModalProps {
  action: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onApproved: (token: string) => void
}

export function ApprovalModal({ action, open, onOpenChange, onApproved }: ApprovalModalProps) {
  const [approvers, setApprovers] = useState<Approver[]>([])
  const [selectedApprover, setSelectedApprover] = useState<Approver | null>(null)
  const [pin, setPin] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      loadApprovers()
    } else {
      setSelectedApprover(null)
      setPin("")
    }
  }, [open])

  async function loadApprovers() {
    const res = await listTeamMembersAction({ status: "active" })
    if (res.success) {
      // For Phase 2, we just show all active members as potential approvers
      // In reality, we might filter by those who actually have the capability
      setApprovers(res.data as Approver[])
    }
  }

  useEffect(() => {
    if (pin.length === 4 && selectedApprover) {
      handleVerify()
    }
  }, [pin])

  async function handleVerify() {
    if (!selectedApprover || pin.length !== 4) return
    setLoading(true)
    let result;
    try {
      result = await grantApprovalAction(action, selectedApprover.id, pin)
    } catch (e) {
      toast.error("Network error occurred")
      return
    } finally {
      setLoading(false)
    }

    if (result.success) {
      ValidationLibrary.success.actionCompleted()
      onApproved(result.data.token)
      onOpenChange(false)
    } else {
      toast.error(result.error || "Incorrect PIN or insufficient permissions.")
      setPin("")
    }
  }

  function handleKeypadClick(digit: string) {
    if (pin.length < 4) {
      setPin(prev => prev + digit)
    }
  }

  function handleBackspace() {
    setPin(prev => prev.slice(0, -1))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] bg-adu-background border-white/15 text-white p-0 overflow-hidden">
        <div className="p-8 flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-adu-warning/10 border border-adu-warning/20 flex items-center justify-center mb-4">
            <Lock className="w-5 h-5 text-adu-warning" />
          </div>
          <DialogHeader className="mb-8">
            <DialogTitle className="font-serif text-2xl font-normal text-center">Approval Required</DialogTitle>
            <p className="text-white/40 text-center text-sm mt-2">
              Action <span className="font-mono text-xs bg-white/10 px-1 rounded">{action}</span> requires manager approval.
            </p>
          </DialogHeader>

          {!selectedApprover ? (
            <div className="w-full">
              <p className="text-xs uppercase tracking-widest text-white/40 mb-4 font-bold">Select Approver</p>
              <div className="grid grid-cols-3 gap-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                {approvers.map(approver => (
                  <div 
                    key={approver.id} 
                    onClick={() => setSelectedApprover(approver)}
                    className="flex flex-col items-center cursor-pointer group p-2 rounded-[20px] hover:bg-white/5 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-full bg-white/5 border border-white/15 flex items-center justify-center overflow-hidden mb-2 group-hover:border-white/40 transition-colors">
                      {approver.avatarUrl ? (
                        <img src={approver.avatarUrl} alt={approver.fullName} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-sm font-light text-white/60">
                          {approver.fullName.split(' ').map(n => n[0]).join('').slice(0,2)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-medium tracking-wide text-white/80 text-center truncate w-full">
                      {approver.fullName.split(' ')[0]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center w-full">
              <button 
                onClick={() => { setSelectedApprover(null); setPin(""); }}
                className="text-[10px] uppercase tracking-widest font-bold text-white/40 hover:text-white transition-colors mb-6"
              >
                ← Change Approver
              </button>

              <div className="flex gap-3 mb-8">
                {[0, 1, 2, 3].map(i => (
                  <div 
                    key={i} 
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${pin.length > i ? "bg-white scale-110 shadow-[0_0_10px_rgba(255,255,255,0.8)]" : "bg-white/20"}`}
                  />
                ))}
              </div>

              {/* Numpad */}
              <div className="grid grid-cols-3 gap-3 w-full px-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                  <button
                    key={num}
                    onClick={() => handleKeypadClick(num.toString())}
                    disabled={loading}
                    className="h-12 rounded-[20px] bg-white/5 hover:bg-white/10 active:bg-white/20 border border-white/15 text-xl font-light transition-colors flex items-center justify-center"
                  >
                    {num}
                  </button>
                ))}
                <div />
                <button
                  onClick={() => handleKeypadClick("0")}
                  disabled={loading}
                  className="h-12 rounded-[20px] bg-white/5 hover:bg-white/10 active:bg-white/20 border border-white/15 text-xl font-light transition-colors flex items-center justify-center"
                >
                  0
                </button>
                <button
                  onClick={handleBackspace}
                  disabled={loading}
                  className="h-12 rounded-[20px] bg-transparent hover:bg-white/5 active:bg-white/10 /40 transition-colors flex items-center justify-center !"
                >
                  ⌫
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
