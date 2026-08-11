"use client"

import { useState, useEffect } from "react"
import { verifyPinAction } from "../actions/pin.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import Image from "next/image"
import { toast } from "sonner"
import { Lock, LogOut } from "lucide-react"

interface TeamMember {
  id: string
  fullName: string
  avatarUrl: string | null
  roleLegacy: string
}

export function SharedDeviceGateway() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null)
  const [pin, setPin] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadMembers() {
      const res = await listTeamMembersAction({ status: "active" })
      if (res.success) {
        setMembers(res.data as TeamMember[])
      }
    }
    loadMembers()
  }, [])

  useEffect(() => {
    if (pin.length === 4 && selectedMember) {
      handleVerify()
    }
  }, [pin])

  async function handleVerify() {
    if (!selectedMember || pin.length !== 4) return
    setLoading(true)
    let result;
    try {
      result = await verifyPinAction(selectedMember.id, pin)
    } catch (e) {
      toast.error("Network error occurred")
      return
    } finally {
      setLoading(false)
    }

    if (result.success) {
      toast.success(`Welcome back, ${selectedMember.fullName.split(' ')[0]}!`)
      // Normally, this would redirect to /calendar and inject the user session context
      setTimeout(() => {
        window.location.href = "/calendar"
      }, 500)
    } else {
      toast.error(result.error || "Incorrect PIN. Please try again.")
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

  if (!selectedMember) {
    return (
      <div className="min-h-screen bg-adu-background text-adu-text flex flex-col items-center justify-center p-8">
        <h1 className="text-xl tracking-tight font-serif font-light tracking-tight mb-2">Welcome to AdoreU</h1>
        <p className="text-adu-text-muted mb-12">Select your profile to unlock</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 max-w-5xl">
          {members.map(member => (
            <div 
              key={member.id} 
              onClick={() => setSelectedMember(member)}
              className="flex flex-col items-center cursor-pointer group"
            >
              <div className="relative w-24 h-24 rounded-full bg-adu-surface border border-adu-border flex items-center justify-center overflow-hidden mb-4 group-hover:border-adu-border group-hover:bg-adu-surface-hover transition-all -[0_0_15px_color-mix(in srgb, var(--foreground) 5%, transparent)] group-hover:-[0_0_20px_color-mix(in srgb, var(--foreground) 10%, transparent)]">
                {member.avatarUrl ? (
                  <Image src={member.avatarUrl} alt={member.fullName} fill className="object-cover" />
                ) : (
                  <span className="text-lg tracking-tight font-light text-adu-text-secondary">
                    {member.fullName.split(' ').map(n => n[0]).join('').slice(0,2)}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium tracking-tight text-adu-text group-hover:text-adu-text transition-colors">
                {member.fullName}
              </p>
              <p className="text-[10px] uppercase tracking-tight text-adu-text-muted mt-1">
                {member.roleLegacy}
              </p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-adu-background text-adu-text flex flex-col items-center justify-center p-8 relative">
      <button 
        onClick={() => { setSelectedMember(null); setPin(""); }}
        className="absolute top-8 left-8 flex items-center text-sm uppercase tracking-tight font-medium text-adu-text-muted hover:text-adu-text transition-colors"
      >
        <LogOut className="w-4 h-4 mr-2" />Professional</button>

      <div className="flex flex-col items-center max-w-sm w-full">
        <div className="relative w-20 h-20 rounded-full bg-adu-surface border border-adu-border flex items-center justify-center overflow-hidden mb-6">
          {selectedMember.avatarUrl ? (
            <Image src={selectedMember.avatarUrl} alt={selectedMember.fullName} fill className="object-cover" />
          ) : (
            <span className="text-base font-light text-adu-text-secondary">
              {selectedMember.fullName.split(' ').map(n => n[0]).join('').slice(0,2)}
            </span>
          )}
        </div>
        
        <h2 className="text-lg tracking-tight font-serif font-light mb-1">{selectedMember.fullName}</h2>
        <p className="text-adu-text-muted text-sm tracking-tight mb-8 flex items-center">
          <Lock className="w-3 h-3 mr-2" />
          Enter PIN to unlock
        </p>

        <div className="flex gap-4 mb-10">
          {[0, 1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`w-4 h-4 rounded-full transition-all duration-300 ${pin.length > i ? "bg-adu-neon text-white border-transparent scale-110 -[0_0_10px_color-mix(in srgb, var(--foreground) 80%, transparent)]" : "bg-adu-surface0"}`}
            />
          ))}
        </div>

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-4 w-full px-8">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              onClick={() => handleKeypadClick(num.toString())}
              disabled={loading}
              className="h-8 rounded-[12px] bg-adu-surface hover:bg-adu-surface-hover active:bg-adu-surface0 border border-adu-border text-lg tracking-tight font-light transition-colors flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleKeypadClick("0")}
            disabled={loading}
            className="h-8 rounded-[12px] bg-adu-surface hover:bg-adu-surface-hover active:bg-adu-surface0 border border-adu-border text-lg tracking-tight font-light transition-colors flex items-center justify-center"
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
    </div>
  )
}
