"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import Image from "next/image"
import { X, Delete, LogOut } from "lucide-react"

import { listSwitchableStaffAction, switchToStaffAction } from "@/domains/team/actions/staff-switch.actions"
import { getWebAuthnAuthenticationOptions, verifyWebAuthnAuthentication } from "@/domains/team/actions/webauthn.actions"
import { startAuthentication } from "@simplewebauthn/browser"
import { signOut } from "@/platform/workspace/actions/auth-actions"

interface LockScreenProps {
  open: boolean
  onUnlock: () => void
}

export function LockScreen({ open, onUnlock }: LockScreenProps) {
  const router = useRouter()
  const [staffList, setStaffList] = useState<any[]>([])
  const [selectedStaff, setSelectedStaff] = useState<any | null>(null)
  const [pin, setPin] = useState("")
  const [loading, setLoading] = useState(false)
  const [shake, setShake] = useState(false)

  // Fetch staff list when opened
  useEffect(() => {
    if (open) {
      listSwitchableStaffAction().then(setStaffList).catch(console.error)
    } else {
      // Reset state when closed
      setSelectedStaff(null)
      setPin("")
    }
  }, [open])

  // Handle PIN entry
  const handlePinSubmit = useCallback(async (submitPin: string) => {
    if (!selectedStaff || submitPin.length !== 4) return
    
    setLoading(true)
    try {
      const result = await switchToStaffAction(selectedStaff.id, submitPin)
      if (result.success) {
        onUnlock()
        router.refresh()
      } else {
        setPin("")
        setShake(true)
        setTimeout(() => setShake(false), 500)
        toast.error(result.error || "Incorrect PIN")
      }
    } catch (e: any) {
      toast.error(e.message || "An error occurred")
      setPin("")
    } finally {
      setLoading(false)
    }
  }, [selectedStaff, onUnlock, router])

  // Handle Passkey selection
  const handleStaffSelect = async (staff: any) => {
    setSelectedStaff(staff)
    if (staff.hasPasskey) {
      setLoading(true)
      try {
        const optionsRes = await getWebAuthnAuthenticationOptions(staff.id)
        if (!optionsRes.success) throw new Error(optionsRes.error)
        
        const authResp = await startAuthentication(optionsRes.data as any)
        
        const verifyRes = await verifyWebAuthnAuthentication(staff.id, authResp)
        if (verifyRes.success) {
          toast.success("Unlocked with Passkey")
          onUnlock()
          router.refresh()
        } else {
          toast.error(verifyRes.error || "Passkey verification failed")
        }
      } catch (e: any) {
        console.error(e)
        // Fail silently back to PIN pad if they cancel the Passkey prompt
        if (e.name !== 'NotAllowedError') {
          toast.error("Passkey authentication failed")
        }
      } finally {
        setLoading(false)
      }
    }
  }

  // Auto-submit when 4 digits reached
  useEffect(() => {
    if (pin.length === 4) {
      handlePinSubmit(pin)
    }
  }, [pin, handlePinSubmit])

  // Physical keyboard support
  useEffect(() => {
    if (!open || !selectedStaff || loading) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Backspace") {
        setPin(p => p.slice(0, -1))
      } else if (e.key === "Escape") {
        setSelectedStaff(null)
        setPin("")
      } else if (/^\d$/.test(e.key) && pin.length < 4) {
        setPin(p => p + e.key)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, selectedStaff, loading, pin])

  if (!open) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] bg-adu-background flex flex-col items-center justify-center overflow-hidden select-none"
      >
        <div className="w-full max-w-2xl px-6 flex flex-col items-center">
          
          {/* Logo / Header */}
          <div className="mb-12 flex flex-col items-center">
            <Image src="/logo-aU.png" alt="AdoreU" width={64} height={64} className="opacity-80 mix-blend-screen mb-6" />
            <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight">
              {selectedStaff ? "Enter PIN" : "Select User"}
            </h1>
            <p className="text-adu-text-muted mt-2">
              {selectedStaff ? `Log in as ${selectedStaff.fullName}` : "Switch accounts or unlock"}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {!selectedStaff ? (
              // STAFF SELECTION GRID
              <motion.div
                key="grid"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 w-full"
              >
                {staffList.map((staff) => (
                  <button
                    key={staff.id}
                    onClick={() => handleStaffSelect(staff)}
                    disabled={!staff.hasPin && !staff.hasPasskey}
                    className="flex flex-col items-center gap-3 p-4 rounded-xl hover:bg-adu-tint/[0.06] transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    <div className="w-20 h-20 rounded-full bg-adu-surface border border-adu-border flex items-center justify-center overflow-hidden shadow-subtle group-hover:scale-105 transition-transform duration-300">
                      {staff.avatarUrl ? (
                        <Image src={staff.avatarUrl} alt={staff.fullName} width={80} height={80} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-base font-medium text-adu-text-secondary">
                          {staff.fullName.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-body1 font-medium text-adu-text truncate w-24">{staff.fullName}</p>
                      <p className="text-caption2 text-adu-text-muted uppercase tracking-tight mt-1">{staff.role}</p>
                    </div>
                    {!staff.hasPin && !staff.hasPasskey && (
                      <span className="mt-1 px-2 py-0.5 rounded-full bg-adu-surface border border-adu-border text-[10px] uppercase tracking-tight text-adu-text-muted">
                        No PIN/Passkey
                      </span>
                    )}
                  </button>
                ))}
              </motion.div>
            ) : (
              // PIN PAD
              <motion.div
                key="pinpad"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: 20 }}
                className="flex flex-col items-center w-full max-w-sm"
              >
                {/* Back button */}
                <button 
                  onClick={() => { setSelectedStaff(null); setPin("") }}
                  className="absolute top-8 left-8 p-3 rounded-full hover:bg-adu-surface text-adu-text-muted transition-colors"
                >
                  <X size={24} />
                </button>

                {/* PIN Dots */}
                <motion.div 
                  className="flex gap-4 mb-12"
                  animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
                  transition={{ duration: 0.4 }}
                >
                  {[0, 1, 2, 3].map(i => (
                    <div 
                      key={i} 
                      className={`w-4 h-4 rounded-full transition-colors duration-200 ${
                        i < pin.length 
                          ? "bg-adu-neon border-adu-neon shadow-[0_0_10px_var(--surface),0.5)]" 
                          : "bg-adu-surface border border-adu-border/50"
                      }`} 
                    />
                  ))}
                </motion.div>

                {/* Numpad */}
                <div className="grid grid-cols-3 gap-x-8 gap-y-6">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                    <button
                      key={num}
                      onClick={() => pin.length < 4 && setPin(p => p + num.toString())}
                      disabled={loading}
                      className="w-20 h-20 rounded-full bg-adu-surface/30 hover:bg-adu-surface text-xl tracking-tight font-light text-adu-text flex items-center justify-center transition-colors border border-transparent hover:border-adu-border/50"
                    >
                      {num}
                    </button>
                  ))}
                  <div />
                  <button
                    onClick={() => pin.length < 4 && setPin(p => p + "0")}
                    disabled={loading}
                    className="w-20 h-20 rounded-full bg-adu-surface/30 hover:bg-adu-surface text-xl tracking-tight font-light text-adu-text flex items-center justify-center transition-colors border border-transparent hover:border-adu-border/50"
                  >
                    0
                  </button>
                  <button
                    onClick={() => setPin(p => p.slice(0, -1))}
                    disabled={loading || pin.length === 0}
                    className="w-20 h-20 rounded-full hover:bg-adu-tint/[0.06] text-adu-text-muted flex items-center justify-center transition-colors"
                  >
                    <Delete size={28} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Admin Login Button */}
          {!selectedStaff && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-16"
            >
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-6 py-2 rounded-full border border-adu-border/50 bg-adu-tint/[0.06] text-adu-text-muted hover:text-adu-text hover:bg-adu-surface transition-colors text-sm font-medium tracking-tight"
              >
                <LogOut className="w-4 h-4" />
                Admin Login
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
