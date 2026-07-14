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
import { Calendar, Clock, User, FileText, Timer } from "lucide-react"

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
  role: string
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
            (m) => m.role === "professional" || m.role === "owner"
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
      <DialogContent className="bg-adu-background border border-adu-border sm:max-w-md p-0 overflow-hidden shadow-2xl rounded-2xl gap-0">
        <DialogHeader className="px-6 py-5 border-b border-adu-border">
          <DialogTitle className="text-xl font-semibold text-adu-text tracking-tight">Block Time</DialogTitle>
          <DialogDescription className="text-sm text-adu-text-secondary mt-1.5">
            Reserve time on a staff member&apos;s schedule
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-6 space-y-6">
          {/* staff */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-adu-text-secondary">Staff Member</Label>
            <Select value={staffId} onValueChange={(v) => v && setStaffId(v)}>
              <SelectTrigger className="w-full bg-adu-surface border border-adu-border h-12 text-adu-text rounded-xl focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-adu-text-muted" />
                  <SelectValue placeholder="Select staff member">
                    {selectedStaffName || "Select staff member"}
                  </SelectValue>
                </div>
              </SelectTrigger>
              <SelectContent className="bg-adu-surface border-adu-border rounded-xl shadow-xl">
                {staff.map((s) => (
                  <SelectItem key={s.id} value={s.id} className="text-adu-text hover:bg-adu-surface-hover focus:bg-adu-surface-hover py-2.5">
                    {s.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-adu-text-secondary">Date</Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-adu-text-muted pointer-events-none">
                <Calendar className="w-4 h-4" />
              </div>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-adu-surface border border-adu-border h-12 text-adu-text rounded-xl focus-visible:ring-1 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-all pl-10 [color-scheme:dark]"
              />
            </div>
          </div>

          {/* Start Time + Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-adu-text-secondary">Start Time</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-adu-text-muted pointer-events-none">
                  <Clock className="w-4 h-4" />
                </div>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="bg-adu-surface border border-adu-border h-12 text-adu-text rounded-xl focus-visible:ring-1 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-all pl-10 [color-scheme:dark]"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-adu-text-secondary">Duration</Label>
              <Select value={duration} onValueChange={(v) => v && setDuration(v)}>
                <SelectTrigger className="w-full bg-adu-surface border border-adu-border h-12 text-adu-text rounded-xl focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all">
                  <div className="flex items-center gap-2">
                    <Timer className="w-4 h-4 text-adu-text-muted" />
                    <SelectValue />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-adu-surface border-adu-border rounded-xl shadow-xl">
                  {DURATION_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="text-adu-text hover:bg-adu-surface-hover focus:bg-adu-surface-hover py-2.5">
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Reason */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-adu-text-secondary">Reason</Label>
            {/* Quick presets */}
            <div className="flex flex-wrap gap-2">
              {REASON_PRESETS.map((r) => {
                const isActive = reason === r;
                return (
                  <button
                    key={r}
                    onClick={() => setReason(r)}
                    type="button"
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
                      isActive 
                        ? "bg-blue-600/10 border-blue-600 text-blue-500 shadow-[0_0_10px_rgba(0,106,254,0.1)]" 
                        : "bg-adu-surface border-adu-border text-adu-text-secondary hover:border-adu-border hover:text-adu-text hover:bg-adu-surface-hover"
                    }`}
                  >
                    {r}
                  </button>
                )
              })}
            </div>
            <div className="relative mt-2">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-adu-text-muted pointer-events-none">
                <FileText className="w-4 h-4" />
              </div>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Or type a custom reason..."
                className="bg-adu-surface border border-adu-border h-12 text-adu-text rounded-xl focus-visible:ring-1 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-all pl-10 placeholder:text-adu-text/30"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-sm font-medium text-red-400 text-center">{error}</p>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-adu-border bg-adu-background">
          <ActionButton
            onClick={handleBlock}
            disabled={!staffId || submitting}
            className="w-full bg-blue-600 text-adu-text hover:bg-blue-700 active:scale-[0.98] transition-all font-semibold shadow-[0_4px_14px_0_rgba(0,106,254,0.39)] disabled:opacity-50 disabled:shadow-none"
          >
            {submitting ? "Blocking..." : "Block Time"}
          </ActionButton>
        </div>
      </DialogContent>
    </Dialog>
  )
}
