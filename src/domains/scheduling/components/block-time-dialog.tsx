"use client"

// AdoreU — Block Time Dialog
// Allows receptionists to block off staff time from the calendar.
// Supports prefill from calendar cell click (staffId, date, time).

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { ActionButton } from "@/components/ui/action-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { bookAppointmentAction } from "../actions/appointment.actions"
import { useAnimationMount } from "@/lib/hooks/use-animation-mount"
import { Loader2 } from "lucide-react"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBlocked?: () => void
  // Prefill from calendar cell click
  prefilledStaffId?: string
  prefilledDate?: string
  prefilledTime?: string
}

interface StaffMember {
  id: string
  fullName: string
  roleLegacy: string
}

const DURATION_OPTIONS = [
  { label: "15 min", value: "15" },
  { label: "30 min", value: "30" },
  { label: "45 min", value: "45" },
  { label: "1 hour", value: "60" },
  { label: "1.5 hours", value: "90" },
  { label: "2 hours", value: "120" },
  { label: "3 hours", value: "180" },
]

const REASON_PRESETS = ["Lunch", "Break", "Personal", "Meeting", "Training", "Travel"]

export function BlockTimeDialog({ open, onOpenChange, onBlocked, prefilledStaffId, prefilledDate, prefilledTime }: Props) {
  const isAnimationReady = useAnimationMount(open, 200)
  
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [staffId, setStaffId] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [startTime, setStartTime] = useState("12:00")
  const [duration, setDuration] = useState("60")
  const [reason, setReason] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (open) {
      setError("")
      setReason("")
      setDuration("60")

      // Apply prefill values from calendar click
      setDate(prefilledDate || new Date().toISOString().split("T")[0])
      setStartTime(prefilledTime || "12:00")

      // Load staff list, then apply prefilled staffId or default to first
      listTeamMembersAction({ status: "active" }).then((result) => {
        if (result.success) {
          const members = (result.data as StaffMember[]).filter(
            (m) => m.roleLegacy === "professional" || m.roleLegacy === "owner"
          )
          setStaff(members)

          // Apply prefilled staff if valid, otherwise default to first member
          if (prefilledStaffId && members.find(m => m.id === prefilledStaffId)) {
            setStaffId(prefilledStaffId)
          } else if (members.length > 0) {
            setStaffId(members[0].id)
          }
        }
      })
    }
  }, [open, prefilledStaffId, prefilledDate, prefilledTime])

  async function handleBlock() {
    if (!staffId) return
    setSubmitting(true)
    setError("")

    const startsAt = new Date(`${date}T${startTime}:00`)

    const result = await bookAppointmentAction({
      primaryStaffId: staffId,
      startsAt,
      type: "blocked",
      notes: `BLOCKED: ${reason || "Break"}`,
      durationMinutes: Number(duration),
      services: [],
    })

    setSubmitting(false)

    if (result.success) {
      onOpenChange(false)
      onBlocked?.()
    } else {
      setError(result.error || "Failed to block time")
    }
  }

  const selectedStaffName = staff.find(s => s.id === staffId)?.fullName ?? ""

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#111111] border border-white/10 sm:max-w-[340px] p-0 rounded-xl gap-0 shadow-2xl">
        <DialogHeader className="px-4 py-3 border-b border-white/5">
          <DialogTitle className="text-[14px] font-medium text-white tracking-tight">Block Time</DialogTitle>
        </DialogHeader>

        {!isAnimationReady ? (
          <div className="h-[320px] flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-white/30" />
          </div>
        ) : (
          <>
            <div className="px-4 py-3 space-y-1">
              {/* Staff */}
              <div className="flex items-center justify-between py-1.5">
                <Label className="text-[13px] font-normal text-muted-foreground">Staff Member</Label>
                <Select value={staffId} onValueChange={(v) => v && setStaffId(v)}>
                  <SelectTrigger className="w-[160px] h-7 bg-white/5 border border-white/10 text-[13px] text-white rounded-md focus:ring-1 focus:ring-white/20 px-2.5">
                    <SelectValue placeholder="Select staff">
                      {selectedStaffName || "Select staff"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1a] border-white/10 rounded-lg">
                    {staff.map((s) => (
                      <SelectItem key={s.id} value={s.id} className="text-[13px] text-white hover:bg-white/5 py-1.5 focus:bg-white/5 focus:text-white">
                        {s.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date */}
              <div className="flex items-center justify-between py-1.5">
                <Label className="text-[13px] font-normal text-muted-foreground">Date</Label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-[160px] h-7 bg-white/5 border border-white/10 text-[13px] text-white rounded-md focus-visible:ring-1 focus-visible:ring-white/20 px-2.5 [color-scheme:dark]"
                />
              </div>

              {/* Start Time */}
              <div className="flex items-center justify-between py-1.5">
                <Label className="text-[13px] font-normal text-muted-foreground">Start Time</Label>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-[160px] h-7 bg-white/5 border border-white/10 text-[13px] text-white rounded-md focus-visible:ring-1 focus-visible:ring-white/20 px-2.5 [color-scheme:dark]"
                />
              </div>

              {/* Duration */}
              <div className="flex items-center justify-between py-1.5">
                <Label className="text-[13px] font-normal text-muted-foreground">Duration</Label>
                <Select value={duration} onValueChange={(v) => v && setDuration(v)}>
                  <SelectTrigger className="w-[160px] h-7 bg-white/5 border border-white/10 text-[13px] text-white rounded-md focus:ring-1 focus:ring-white/20 px-2.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1a] border-white/10 rounded-lg">
                    {DURATION_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value} className="text-[13px] text-white hover:bg-white/5 py-1.5 focus:bg-white/5 focus:text-white">
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Reason Section */}
            <div className="px-4 py-3 border-t border-white/5">
              <Label className="text-[13px] font-normal text-muted-foreground block mb-3">Reason</Label>
              <div className="flex flex-wrap gap-2 mb-3">
                {REASON_PRESETS.map((r) => {
                  const isActive = reason === r;
                  return (
                    <button
                      key={r}
                      onClick={() => setReason(r)}
                      type="button"
                      className={`px-3 py-1 rounded-full text-[12px] font-medium transition-all duration-200 border ${
                        isActive 
                          ? "bg-white/10 border-white/20 text-white" 
                          : "bg-white/5 border-transparent text-muted-foreground hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {r}
                    </button>
                  )
                })}
              </div>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Or type a custom reason..."
                className="w-full h-8 bg-white/5 border border-white/10 text-[13px] text-white rounded-md focus-visible:ring-1 focus-visible:ring-white/20 px-3 placeholder:text-muted-foreground/50"
              />
            </div>

            {error && (
              <div className="px-4 pb-2">
                <div className="p-2 bg-red-500/10 border border-red-500/20 rounded-md">
                  <p className="text-[12px] font-medium text-red-400 text-center">{error}</p>
                </div>
              </div>
            )}

            <div className="p-3 border-t border-white/5 bg-[#111111] rounded-b-xl">
              <ActionButton
                onClick={handleBlock}
                disabled={!staffId || submitting}
                className="w-full h-8 bg-white/10 text-white hover:bg-white/20 active:scale-[0.98] transition-all text-[13px] font-medium rounded-md disabled:opacity-50 border border-white/5"
              >
                {submitting ? "Blocking..." : "Block Time"}
              </ActionButton>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
