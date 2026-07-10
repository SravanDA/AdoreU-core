"use client"

import { useState, useEffect } from "react"
import { verifyPinAction } from "../actions/pin.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { toast } from "sonner"
import { Lock, LogOut } from "lucide-react"

interface TeamMember {
  id: string
  fullName: string
  avatarUrl: string | null
  role: string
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
      // Normally, this would redirect to /today and inject the user session context
      setTimeout(() => {
        window.location.href = "/today"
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
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8">
        <h1 className="text-3xl font-serif font-light tracking-tight mb-2">Welcome to AdoreU</h1>
        <p className="text-white/40 mb-12">Select your profile to unlock</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 max-w-5xl">
          {members.map(member => (
            <div 
              key={member.id} 
              onClick={() => setSelectedMember(member)}
              className="flex flex-col items-center cursor-pointer group"
            >
              <div className="w-24 h-24 rounded-full bg-white/5 border border-white/15 flex items-center justify-center overflow-hidden mb-4 group-hover:border-white/40 group-hover:bg-white/10 transition-all shadow-[0_0_15px_rgba(255,255,255,0.05)] group-hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                {member.avatarUrl ? (
                  <img src={member.avatarUrl} alt={member.fullName} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-light text-white/60">
                    {member.fullName.split(' ').map(n => n[0]).join('').slice(0,2)}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium tracking-wide text-white/80 group-hover:text-white transition-colors">
                {member.fullName}
              </p>
              <p className="text-[10px] uppercase tracking-widest text-white/40 mt-1">
                {member.role}
              </p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8 relative">
      <button 
        onClick={() => { setSelectedMember(null); setPin(""); }}
        className="absolute top-8 left-8 flex items-center text-sm uppercase tracking-widest font-bold text-white/40 hover:text-white transition-colors"
      >
        <LogOut className="w-4 h-4 mr-2" />Professional</button>

      <div className="flex flex-col items-center max-w-sm w-full">
        <div className="w-20 h-20 rounded-full bg-white/5 border border-white/20 flex items-center justify-center overflow-hidden mb-6">
          {selectedMember.avatarUrl ? (
            <img src={selectedMember.avatarUrl} alt={selectedMember.fullName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-xl font-light text-white/60">
              {selectedMember.fullName.split(' ').map(n => n[0]).join('').slice(0,2)}
            </span>
          )}
        </div>
        
        <h2 className="text-2xl font-serif font-light mb-1">{selectedMember.fullName}</h2>
        <p className="text-white/40 text-sm tracking-wide mb-8 flex items-center">
          <Lock className="w-3 h-3 mr-2" />
          Enter PIN to unlock
        </p>

        <div className="flex gap-4 mb-10">
          {[0, 1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`w-4 h-4 rounded-full transition-all duration-300 ${pin.length > i ? "bg-white scale-110 shadow-[0_0_10px_rgba(255,255,255,0.8)]" : "bg-white/20"}`}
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
              className="h-16 rounded-[24px] bg-white/5 hover:bg-white/10 active:bg-white/20 border border-white/15 text-2xl font-light transition-colors flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleKeypadClick("0")}
            disabled={loading}
            className="h-16 rounded-[24px] bg-white/5 hover:bg-white/10 active:bg-white/20 border border-white/15 text-2xl font-light transition-colors flex items-center justify-center"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            disabled={loading}
            className="h-16 rounded-[24px] bg-transparent hover:bg-white/5 active:bg-white/10 /40 transition-colors flex items-center justify-center !"
          >
            ⌫
          </button>
        </div>
      </div>
    </div>
  )
}
