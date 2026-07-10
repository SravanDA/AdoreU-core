"use client"

// AdoreU — Block Time Dialog
// Allows receptionists to block off staff time from the calendar.
// Supports prefill from calendar cell click (staffId, date, time).

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ActionButton } from "@/components/ui/action-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { bookAppointmentAction } from "../actions/appointment.actions"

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
      <DialogContent className="bg-adu-background border-adu-border rounded-[20px] max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-[1.15rem] font-semibold text-white">Block Time</DialogTitle>
          <p className="text-caption2 text-adu-text-muted mt-0.5">Reserve time on a staff member&apos;s schedule</p>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* staff */}
          <div>
            <Label className="text-caption2 text-adu-text-secondary mb-2 block">staff Member</Label>
            <Select value={staffId} onValueChange={(v) => v && setStaffId(v)}>
              <SelectTrigger className="bg-adu-surface border-0 h-11 text-white rounded-[20px]">
                <SelectValue placeholder="Select staff member">
                  {selectedStaffName || "Select staff member"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-adu-surface border-adu-border rounded-[20px]">
                {staff.map((s) => (
                  <SelectItem key={s.id} value={s.id} className="text-white hover:bg-white/[0.04]">
                    {s.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div>
            <Label className="text-caption2 text-adu-text-secondary mb-2 block">Date</Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-adu-surface border-0 h-11 text-white rounded-[20px]"
            />
          </div>

          {/* Start Time + Duration */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block">Start Time</Label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="bg-adu-surface border-0 h-11 text-white rounded-[20px]"
              />
            </div>
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block">Duration</Label>
              <Select value={duration} onValueChange={(v) => v && setDuration(v)}>
                <SelectTrigger className="bg-adu-surface border-0 h-11 text-white rounded-[20px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-adu-surface border-adu-border rounded-[20px]">
                  {DURATION_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="text-white">
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Reason */}
          <div>
            <Label className="text-caption2 text-adu-text-secondary mb-2 block">Reason</Label>
            {/* Quick presets */}
            <div className="flex flex-wrap gap-1.5 mb-2">
              {REASON_PRESETS.map((r) => (
                <Button
                  key={r}
                  onClick={() => setReason(r)}
                  className={`px-3 py-1 rounded-[20px] text-micro font-medium transition-colors ${ reason === r ? "bg-adu-periwinkle/20 text-adu-periwinkle" : "bg-adu-surface text-adu-text-muted hover:text-white" }`}
                >
                  {r}
                </Button>
              ))}
            </div>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Or type a custom reason…"
              className="bg-adu-surface border-0 h-11 text-white rounded-[20px] placeholder:text-adu-text-muted/60"
            />
          </div>

          {error && (
            <p className="text-caption2 text-adu-critical">{error}</p>
          )}

          <ActionButton
            onClick={handleBlock}
            disabled={!staffId}
            className="w-full bg-adu-periwinkle rounded-[20px] h-11 text-caption font-semibold hover:bg-adu-periwinkle/90"
          >
            Block Time
          </ActionButton>
        </div>
      </DialogContent>
    </Dialog>
  )
}
