"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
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
import { errors } from "@/lib/experience-language"

interface Approver {
  id: string
  fullName: string
  avatarUrl: string | null
  roleLegacy: string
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
      toast.error(errors.connectivity.interrupted)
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
      <DialogContent className="sm:max-w-[450px] bg-adu-background border-adu-border text-adu-text p-0 overflow-hidden">
        <div className="p-8 flex flex-col items-center">
          <div className="w-5 h-5 rounded-full bg-adu-warning/10 border border-adu-warning/20 flex items-center justify-center mb-4">
            <Lock className="w-5 h-5 text-adu-warning" />
          </div>
          <DialogHeader className="mb-8">
            <DialogTitle className="font-serif text-lg tracking-tight font-normal text-center">Approval Required</DialogTitle>
            <p className="text-adu-text-muted text-center text-sm mt-2">
              <span className="font-medium text-adu-text">{action.split('.').map(s => s.replace(/_/g, ' ')).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' — ')}</span> requires manager approval.
            </p>
          </DialogHeader>

          {!selectedApprover ? (
            <div className="w-full">
              <p className="text-xs uppercase tracking-tight text-adu-text-muted mb-4 font-medium">Select Approver</p>
              <div className="grid grid-cols-3 gap-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                {approvers.map(approver => (
                  <div 
                    key={approver.id} 
                    onClick={() => setSelectedApprover(approver)}
                    className="flex flex-col items-center cursor-pointer group p-2 rounded-[12px] hover:bg-adu-surface-hover transition-colors"
                  >
                    <div className="relative w-5 h-5 rounded-full bg-adu-surface border border-adu-border flex items-center justify-center overflow-hidden mb-2 group-hover:border-adu-border transition-colors">
                      {approver.avatarUrl ? (
                        <Image src={approver.avatarUrl} alt={approver.fullName} fill className="object-cover" />
                      ) : (
                        <span className="text-sm font-light text-adu-text-secondary">
                          {approver.fullName.split(' ').map(n => n[0]).join('').slice(0,2)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-medium tracking-tight text-adu-text text-center truncate w-full">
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
                className="text-[10px] uppercase tracking-tight font-medium text-adu-text-muted hover:text-adu-text transition-colors mb-6"
              >
                ← Change Approver
              </button>

              <div className="flex gap-3 mb-8">
                {[0, 1, 2, 3].map(i => (
                  <div 
                    key={i} 
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${pin.length > i ? "bg-adu-neon text-white border-transparent scale-110 -[0_0_10px_color-mix(in srgb, var(--foreground) 80%, transparent)]" : "bg-adu-surface0"}`}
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
                    className="h-8 rounded-[12px] bg-adu-surface hover:bg-adu-surface-hover active:bg-adu-surface0 border border-adu-border text-base font-light transition-colors flex items-center justify-center"
                  >
                    {num}
                  </button>
                ))}
                <div />
                <button
                  onClick={() => handleKeypadClick("0")}
                  disabled={loading}
                  className="h-8 rounded-[12px] bg-adu-surface hover:bg-adu-surface-hover active:bg-adu-surface0 border border-adu-border text-base font-light transition-colors flex items-center justify-center"
                >
                  0
                </button>
                <button
                  onClick={handleBackspace}
                  disabled={loading}
                  className="h-8 rounded-[12px] bg-transparent hover:bg-adu-surface-hover active:bg-adu-surface0 /40 transition-colors flex items-center justify-center !"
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
